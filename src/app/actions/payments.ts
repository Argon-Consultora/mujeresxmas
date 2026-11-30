"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { PAYMENT_NOTIFICATIONS_PATH, ROUTES } from "@/config/navigation"
import { PAYMENTS } from "@/content/pagos"
import { getAccountSummary } from "@/lib/account"
import { cancelRenewal } from "@/lib/billing"
import { createPayment } from "@/lib/paypertic"
import { paymentsMode } from "@/lib/payments"
import { listPlans } from "@/lib/plans"
import { getRequestOrigin } from "@/lib/site-url"
import { createAdminClient } from "@/lib/supabase/admin"

export type SubscribeState = { status: "idle" } | { status: "error"; message: string }

const FAILED = "No pudimos iniciar el pago. Volvé a intentar en unos minutos."

// Suscribirse a un plan pago: registra el pago, lo crea en Pay per TIC y lleva a su formulario,
// donde se paga el primer mes y se adhiere la tarjeta para los meses siguientes.
export async function startSubscription(planId: string): Promise<SubscribeState> {
  const mode = paymentsMode()
  if (mode === "off") return { status: "error", message: "Los pagos todavía no están habilitados." }

  const summary = await getAccountSummary()
  if (!summary?.user.email) redirect(`${ROUTES.login}?next=${encodeURIComponent(ROUTES.membresia)}`)
  // El mismo plan solo si lo canceló: vuelve a pagar y sigue sin cortes
  if (summary.membership?.planId === planId && !summary.membership.cancelAtPeriodEnd) {
    return { status: "error", message: "Ya tenés este plan." }
  }

  const plan = (await listPlans())?.find((p) => p.id === planId)
  if (!plan?.isActive || !plan.priceArs || plan.priceArs <= 0) {
    return { status: "error", message: "Ese plan no está disponible." }
  }

  const supabase = createAdminClient()
  if (!supabase) {
    console.error("[startSubscription] falta SUPABASE_SECRET_KEY")
    return { status: "error", message: FAILED }
  }

  // Único por pago: Pay per TIC rechaza un external_transaction_id repetido
  const externalTransactionId = `mx-${crypto.randomUUID()}`
  const { error } = await supabase.from("payments").insert({
    user_id: summary.user.id,
    plan_id: plan.id,
    external_transaction_id: externalTransactionId,
    amount: plan.priceArs,
    // Simulado: queda aprobado y la página de vuelta activa el plan
    status: mode === "simulated" ? "approved" : "pending",
  })
  if (error) {
    console.error("[startSubscription] insert", error.code, error.message)
    return { status: "error", message: FAILED }
  }

  const origin = await getRequestOrigin()
  const returnUrl = `${origin}${ROUTES.membresiaPago}?pago=${externalTransactionId}`
  if (mode === "simulated") redirect(returnUrl)

  const name = [summary.user.firstName, summary.user.lastName].filter(Boolean).join(" ") || summary.user.email
  const payment = await createPayment({
    externalTransactionId,
    amount: plan.priceArs,
    conceptId: process.env.PAYPERTIC_CONCEPT_ID?.trim() || plan.id,
    description: PAYMENTS.conceptDescription.replace("{plan}", plan.name),
    payer: { name, email: summary.user.email, reference: summary.user.id },
    returnUrl,
    backUrl: `${origin}${ROUTES.membresia}`,
    notificationUrl: `${origin}${PAYMENT_NOTIFICATIONS_PATH}`,
  })
  if (!payment?.form_url) {
    await supabase.from("payments").update({ status: "error" }).eq("external_transaction_id", externalTransactionId)
    return { status: "error", message: FAILED }
  }

  await supabase
    .from("payments")
    .update({ provider_payment_id: payment.id, status: payment.status, form_url: payment.form_url })
    .eq("external_transaction_id", externalTransactionId)

  redirect(payment.form_url)
}

export type CancelState = { status: "idle" } | { status: "done" } | { status: "error"; message: string }

// Cancelar el plan pago desde Mi cuenta: no se debita más y el plan sigue hasta el vencimiento.
export async function cancelMembership(): Promise<CancelState> {
  const summary = await getAccountSummary()
  if (!summary) redirect(`${ROUTES.login}?next=${encodeURIComponent(ROUTES.miCuenta)}`)
  if (!summary.membership?.renewsAt || summary.membership.cancelAtPeriodEnd) {
    return { status: "error", message: PAYMENTS.cancel.nothingToCancel }
  }
  const result = await cancelRenewal(summary.user.id)
  if (!result.ok) return { status: "error", message: PAYMENTS.cancel.failed }
  revalidatePath(ROUTES.miCuenta)
  return { status: "done" }
}
