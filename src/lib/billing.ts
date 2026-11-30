import { PAYMENT_NOTIFICATIONS_PATH } from "@/config/navigation"
import { PAYMENTS } from "@/content/pagos"
import { cancelKiero } from "@/lib/kiero"
import { cancelSubscription, chargeSubscription } from "@/lib/paypertic"
import { applyPayment, paymentsMode, syncsKiero, usesPaypertic, type PaymentRow } from "@/lib/payments"
import { createAdminClient } from "@/lib/supabase/admin"

// Cobro mensual de los planes pagos. Lo corre una tarea diaria (/api/cron/cobros):
// 1. Unos días antes del vencimiento (renews_at), pide a Pay per TIC el débito del mes siguiente sobre
//    la adhesión. Cuando lo aprueba, el aviso de pago renueva el plan un mes más.
// 2. Si la socia canceló y llegó el vencimiento, baja a Inicio y se da de baja en Kiero.
// 3. Si pasaron unos días del vencimiento y el mes no se pagó (rechazado o sin adhesión), lo mismo.
// Solo mira las membresías con vencimiento: las asignadas a mano desde el panel no se tocan.

// Cuántos días antes del vencimiento se pide el débito
export const CHARGE_DAYS_BEFORE = 3
// Cuántos días después del vencimiento se espera un pago antes de bajar a Inicio
export const GRACE_DAYS = 3

const DAY_MS = 24 * 60 * 60 * 1000

type DueMembership = {
  id: string
  user_id: string
  plan_id: string
  subscription_id: string | null
  renews_at: string
  cancel_at_period_end: boolean
  plans: { name: string; price_ars: number | null } | null
}

export type BillingReport = { charged: number; downgraded: number; failed: number }

// Baja a Inicio y da de baja en Kiero.
export async function downgradeToFree(userId: string) {
  const supabase = createAdminClient()
  if (!supabase) return false
  const { error } = await supabase.rpc("downgrade_to_free", { target: userId })
  if (error) {
    console.error("[downgradeToFree]", error.code, error.message)
    return false
  }

  const { data: kiero } = await supabase
    .from("kiero_accounts")
    .select("email, canceled_at")
    .eq("user_id", userId)
    .maybeSingle()
  if (kiero && !kiero.canceled_at && !syncsKiero()) {
    console.info("[downgradeToFree] modo prueba: se simula la baja en Kiero de", userId)
  } else if (kiero && !kiero.canceled_at) {
    const result = await cancelKiero(kiero.email)
    if (result.ok) {
      await supabase
        .from("kiero_accounts")
        .update({ status: result.data.status, canceled_at: new Date().toISOString() })
        .eq("user_id", userId)
    } else {
      console.error("[downgradeToFree] Kiero no respondió para", userId)
    }
  }
  return true
}

// Pide el débito del mes siguiente. En modo simulado se aprueba en el momento.
async function chargeNextMonth(membership: DueMembership) {
  const supabase = createAdminClient()!
  const amount = membership.plans?.price_ars ?? 0
  if (!membership.subscription_id || amount <= 0) return false

  const externalTransactionId = `mx-${crypto.randomUUID()}`
  const mode = paymentsMode()
  const { data: row, error } = await supabase
    .from("payments")
    .insert({
      user_id: membership.user_id,
      plan_id: membership.plan_id,
      external_transaction_id: externalTransactionId,
      kind: "recurring",
      amount,
      period_end: membership.renews_at,
      status: mode === "simulated" ? "approved" : "pending",
      subscription_id: membership.subscription_id,
    })
    .select(
      "id, user_id, plan_id, external_transaction_id, provider_payment_id, amount, status, applied_at, created_at, kind"
    )
    .single<PaymentRow>()
  // 23505: el débito de este mes ya estaba pedido
  if (error) {
    if (error.code !== "23505") console.error("[chargeNextMonth] insert", error.code, error.message)
    return false
  }

  if (mode === "simulated") return applyPayment(row, membership.subscription_id)

  const payment = await chargeSubscription(membership.subscription_id, {
    externalTransactionId,
    amount,
    conceptId: process.env.PAYPERTIC_CONCEPT_ID?.trim() || membership.plan_id,
    description: PAYMENTS.monthlyConcept.replace("{plan}", membership.plans?.name ?? ""),
    dueDate: new Date(Math.max(new Date(membership.renews_at).getTime(), Date.now() + DAY_MS)),
    notificationUrl: `${siteUrl()}${PAYMENT_NOTIFICATIONS_PATH}`,
  })
  if (!payment) {
    // Se borra para volver a intentarlo mañana
    await supabase.from("payments").delete().eq("id", row.id)
    return false
  }
  await supabase
    .from("payments")
    .update({ provider_payment_id: payment.id, status: payment.status, status_detail: payment.status_detail ?? null })
    .eq("id", row.id)
  return true
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "")
}

export async function runMonthlyBilling(now = new Date()): Promise<BillingReport | null> {
  if (paymentsMode() === "off") return null
  const supabase = createAdminClient()
  if (!supabase) return null

  const chargeUntil = new Date(now.getTime() + CHARGE_DAYS_BEFORE * DAY_MS).toISOString()
  const { data, error } = await supabase
    .from("memberships")
    .select("id, user_id, plan_id, subscription_id, renews_at, cancel_at_period_end, plans (name, price_ars)")
    .eq("status", "active")
    .not("renews_at", "is", null)
    .lte("renews_at", chargeUntil)
  if (error) {
    console.error("[runMonthlyBilling]", error.code, error.message)
    return null
  }

  const report: BillingReport = { charged: 0, downgraded: 0, failed: 0 }
  for (const membership of (data ?? []) as unknown as DueMembership[]) {
    const renewsAt = new Date(membership.renews_at).getTime()
    const expired = renewsAt <= now.getTime()
    const graceOver = renewsAt + GRACE_DAYS * DAY_MS <= now.getTime()

    if ((membership.cancel_at_period_end && expired) || graceOver) {
      if (await downgradeToFree(membership.user_id)) report.downgraded++
      else report.failed++
      continue
    }
    if (membership.cancel_at_period_end || !membership.subscription_id) continue

    // ¿Ya se pidió el débito de este vencimiento?
    const { data: existing } = await supabase
      .from("payments")
      .select("id")
      .eq("user_id", membership.user_id)
      .eq("kind", "recurring")
      .eq("period_end", membership.renews_at)
      .limit(1)
    if (existing?.length) continue

    if (await chargeNextMonth(membership)) report.charged++
    else report.failed++
  }
  return report
}

// La socia cancela su plan pago: se cancela la adhesión en Pay per TIC (no se le debita más) y el plan
// sigue hasta el vencimiento. Devuelve la fecha hasta la que sigue activo.
export async function cancelRenewal(userId: string): Promise<{ ok: true; until: string } | { ok: false }> {
  const supabase = createAdminClient()
  if (!supabase) return { ok: false }
  const { data: membership } = await supabase
    .from("memberships")
    .select("id, subscription_id, renews_at")
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle()
  // Solo los planes que se pagan por el sitio (con vencimiento); los asignados a mano, desde el panel
  if (!membership?.renews_at) return { ok: false }

  if (membership.subscription_id && usesPaypertic()) {
    const canceled = await cancelSubscription(membership.subscription_id, "Cancelada por la socia desde el sitio")
    if (!canceled) return { ok: false }
  }

  const { error } = await supabase.from("memberships").update({ cancel_at_period_end: true }).eq("id", membership.id)
  if (error) {
    console.error("[cancelRenewal]", error.code, error.message)
    return { ok: false }
  }
  return { ok: true, until: membership.renews_at }
}
