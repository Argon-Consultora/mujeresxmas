import { subscribeToKiero } from "@/lib/kiero"
import { getPayment, payperticMode, subscriptionIdOf, type PayperticPayment } from "@/lib/paypertic"
import { createAdminClient } from "@/lib/supabase/admin"

// Cobros de los planes pagos. El estado de cada pago siempre se confirma consultando a Pay per TIC
// (los avisos que llegan al sitio no vienen firmados) y recién ahí se activa el plan.
//
// Modos:
// - live: PAYPERTIC_MODE=live y credenciales de producción. Cobra de verdad.
// - test: PAYPERTIC_MODE=test y credenciales de la cuenta de prueba. Usa la API, pero solo acepta
//   tarjetas de prueba. Kiero no se toca (el alta y la baja automáticas se simulan).
// - simulated: en local sin PAYPERTIC_MODE. No llama a Pay per TIC: el pago se aprueba solo, para
//   probar el circuito completo.
// - off: en el sitio publicado sin PAYPERTIC_MODE. Los planes pagos siguen en "Próximamente".
export type PaymentsMode = "live" | "test" | "simulated" | "off"

export function paymentsMode(): PaymentsMode {
  const mode = payperticMode()
  if (mode) return mode
  return process.env.NODE_ENV === "production" ? "off" : "simulated"
}

export type PaymentRow = {
  id: string
  user_id: string
  plan_id: string
  external_transaction_id: string
  provider_payment_id: string | null
  amount: number
  status: string
  applied_at: string | null
  created_at: string
  kind: "first" | "recurring"
}

// Estados de Pay per TIC que cuentan como pagado
const PAID_STATUSES = new Set(["approved", "accredited"])

// ¿Se usa la API de Pay per TIC? (en prueba o en producción)
export function usesPaypertic(mode: PaymentsMode = paymentsMode()) {
  return mode === "live" || mode === "test"
}

// El alta y la baja automáticas en Kiero solo con pagos reales; con pagos de prueba o simulados se
// simulan, para no mandar invitaciones de verdad. El panel sigue pudiendo dar de alta a mano.
export function syncsKiero() {
  return paymentsMode() === "live"
}

export function isPaidStatus(status: string) {
  return PAID_STATUSES.has(status)
}

// Activa (primer pago) o renueva (débito mensual) el plan del pago, una sola vez y da de alta en Kiero si el plan es pago.
export async function applyPayment(row: PaymentRow, subscriptionId: string | null) {
  const supabase = createAdminClient()
  if (!supabase) return false

  // Marca el pago como aplicado solo si todavía no lo estaba: si llegan dos avisos a la vez, uno solo sigue
  const { data: claimed } = await supabase
    .from("payments")
    .update({ applied_at: new Date().toISOString() })
    .eq("id", row.id)
    .is("applied_at", null)
    .select("id")
  if (!claimed?.length) return true

  const { error } = await supabase.rpc("activate_paid_membership", {
    target: row.user_id,
    plan: row.plan_id,
    subscription: subscriptionId,
  })
  if (error) {
    console.error("[applyPayment] activate_paid_membership", error.code, error.message)
    await supabase.from("payments").update({ applied_at: null }).eq("id", row.id)
    return false
  }

  // Kiero se da de alta con el primer pago; los débitos mensuales solo renuevan el plan
  if (row.kind === "first") await activateKiero(row.user_id)
  return true
}

// Alta en Kiero (incluido en el plan pago). Si Kiero falla, el plan queda activo igual y la
// administradora puede darla de alta desde el panel.
async function activateKiero(userId: string) {
  const supabase = createAdminClient()
  if (!supabase) return
  if (!syncsKiero()) {
    console.info("[activateKiero] pago de prueba: se simula el alta en Kiero de", userId)
    return
  }
  // Ya tiene Kiero activo (p. ej. volvió a pagar después de cancelar)
  const { data: current } = await supabase
    .from("kiero_accounts")
    .select("canceled_at")
    .eq("user_id", userId)
    .maybeSingle()
  if (current && !current.canceled_at) return

  const { data: user } = await supabase.auth.admin.getUserById(userId)
  const email = user?.user?.email
  if (!email) return

  const result = await subscribeToKiero(email)
  if (!result.ok) {
    console.error("[activateKiero] Kiero no respondió para", userId)
    return
  }
  const { status, invitationToken, invitationExpiresAt } = result.data
  const { error } = await supabase.from("kiero_accounts").upsert({
    user_id: userId,
    email: result.data.email,
    status,
    invitation_token: invitationToken,
    invitation_expires_at: invitationExpiresAt,
    canceled_at: null,
  })
  if (error) console.error("[activateKiero]", error.code, error.message)
}

// Guarda lo que respondió Pay per TIC y, si el pago está aprobado, activa el plan.
async function syncPayment(row: PaymentRow, payment: PayperticPayment) {
  const supabase = createAdminClient()
  if (!supabase) return row.status
  const subscriptionId = subscriptionIdOf(payment)
  await supabase
    .from("payments")
    .update({
      provider_payment_id: payment.id,
      status: payment.status,
      status_detail: payment.status_detail ?? null,
      subscription_id: subscriptionId,
      paid_at: payment.paid_date ?? null,
      provider_data: payment,
    })
    .eq("id", row.id)

  if (isPaidStatus(payment.status)) await applyPayment(row, subscriptionId)
  return payment.status
}

const ROW_COLUMNS =
  "id, user_id, plan_id, external_transaction_id, provider_payment_id, amount, status, applied_at, created_at, kind"

// Confirma un pago con la API a partir del id de Pay per TIC (aviso) o del nuestro (vuelta del
// formulario). Devuelve el estado confirmado y el plan, o null si no se encontró.
export async function confirmPayment(ref: { providerPaymentId?: string; externalTransactionId?: string }) {
  const supabase = createAdminClient()
  if (!supabase) return null

  let query = supabase.from("payments").select(ROW_COLUMNS)
  if (ref.externalTransactionId) query = query.eq("external_transaction_id", ref.externalTransactionId)
  else if (ref.providerPaymentId) query = query.eq("provider_payment_id", ref.providerPaymentId)
  else return null
  const { data: row } = await query.maybeSingle<PaymentRow>()
  if (!row) return null
  const result = (status: string) => ({
    status,
    planId: row.plan_id,
    userId: row.user_id,
    amount: Number(row.amount),
    createdAt: row.created_at,
  })

  // Simulado: el pago ya quedó aprobado al crearlo
  if (!usesPaypertic()) {
    if (isPaidStatus(row.status) && !row.applied_at) await applyPayment(row, null)
    return result(row.status)
  }

  const providerId = row.provider_payment_id ?? ref.providerPaymentId
  if (!providerId) return result(row.status)
  const payment = await getPayment(providerId)
  // El aviso tiene que corresponder a este pago
  if (!payment || payment.external_transaction_id !== row.external_transaction_id) return result(row.status)
  return result(await syncPayment(row, payment))
}
