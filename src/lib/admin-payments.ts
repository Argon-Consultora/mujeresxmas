import { connection } from "next/server"

import { getAdminView } from "@/lib/admin"
import { isPaidStatus, paymentsMode, type PaymentsMode } from "@/lib/payments"
import { createAdminClient } from "@/lib/supabase/admin"

// Datos de la sección Pagos del panel: los cobros de Pay per TIC y las suscripciones a planes pagos.
// Las membresías de otras usuarias no se leen con la sesión (RLS), así que se usa el cliente del
// servidor, siempre después de verificar que quien pide es administradora.

export type PaymentStatusGroup = "paid" | "pending" | "failed"

export type AdminPayment = {
  id: string
  userId: string
  name: string
  email: string
  planName: string
  kind: "first" | "recurring"
  amount: number
  status: string
  group: PaymentStatusGroup
  // Cuándo se pagó o, si no se pagó, cuándo se creó
  date: string
}

export type AdminSubscription = {
  userId: string
  name: string
  email: string
  planName: string
  amount: number
  renewsAt: string
  canceled: boolean
  // Tiene la tarjeta adherida para el débito automático
  autoDebit: boolean
}

export type AdminPaymentsData = {
  mode: PaymentsMode
  payments: AdminPayment[]
  subscriptions: AdminSubscription[]
  stats: { collectedThisMonth: number; activeSubscriptions: number; canceling: number; pending: number }
}

const PENDING_STATUSES = new Set(["pending", "in_process", "processing", "issued"])

export function statusGroup(status: string): PaymentStatusGroup {
  if (isPaidStatus(status)) return "paid"
  return PENDING_STATUSES.has(status) ? "pending" : "failed"
}

type PaymentRow = {
  id: string
  user_id: string
  plan_id: string
  kind: "first" | "recurring"
  amount: number
  status: string
  paid_at: string | null
  created_at: string
}

type MembershipRow = {
  user_id: string
  plan_id: string
  renews_at: string
  cancel_at_period_end: boolean
  subscription_id: string | null
}

// Primer día del mes en curso, en hora de Argentina
function monthStart(now: Date) {
  const local = new Date(now.getTime() - 3 * 60 * 60 * 1000)
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1, 3))
}

// null si no es administradora o no se pudo leer.
export async function getAdminPayments(): Promise<AdminPaymentsData | null> {
  await connection()
  if (!(await getAdminView())) return null
  const supabase = createAdminClient()
  if (!supabase) {
    console.error("[getAdminPayments] falta SUPABASE_SECRET_KEY")
    return null
  }

  const [payments, memberships, plans] = await Promise.all([
    supabase
      .from("payments")
      .select("id, user_id, plan_id, kind, amount, status, paid_at, created_at")
      .order("created_at", { ascending: false })
      .limit(300),
    supabase
      .from("memberships")
      .select("user_id, plan_id, renews_at, cancel_at_period_end, subscription_id")
      .eq("status", "active")
      .not("renews_at", "is", null)
      .order("renews_at"),
    supabase.from("plans").select("id, name, price_ars"),
  ])
  const failed = [payments, memberships, plans].find((result) => result.error)
  if (failed?.error) {
    console.error("[getAdminPayments]", failed.error.code, failed.error.message)
    return null
  }

  const paymentRows = (payments.data ?? []) as PaymentRow[]
  const membershipRows = (memberships.data ?? []) as MembershipRow[]
  const planById = new Map((plans.data ?? []).map((plan) => [plan.id as string, plan]))

  // Nombre y correo de cada usuaria que aparece
  const userIds = [...new Set([...paymentRows, ...membershipRows].map((row) => row.user_id))]
  const people = new Map<string, { name: string; email: string }>()
  if (userIds.length) {
    const [{ data: profiles }, users] = await Promise.all([
      supabase.from("profiles").select("id, first_name, last_name").in("id", userIds),
      Promise.all(userIds.map((id) => supabase.auth.admin.getUserById(id))),
    ])
    const profileById = new Map((profiles ?? []).map((profile) => [profile.id as string, profile]))
    userIds.forEach((id, index) => {
      const profile = profileById.get(id)
      const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ")
      people.set(id, { name, email: users[index].data.user?.email ?? "" })
    })
  }
  const person = (id: string) => people.get(id) ?? { name: "", email: "" }
  const planName = (id: string) => (planById.get(id)?.name as string | undefined) ?? id

  const adminPayments: AdminPayment[] = paymentRows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    ...person(row.user_id),
    planName: planName(row.plan_id),
    kind: row.kind,
    amount: Number(row.amount),
    status: row.status,
    group: statusGroup(row.status),
    date: row.paid_at ?? row.created_at,
  }))

  const subscriptions: AdminSubscription[] = membershipRows.map((row) => ({
    userId: row.user_id,
    ...person(row.user_id),
    planName: planName(row.plan_id),
    amount: Number(planById.get(row.plan_id)?.price_ars ?? 0),
    renewsAt: row.renews_at,
    canceled: row.cancel_at_period_end,
    autoDebit: Boolean(row.subscription_id),
  }))

  const since = monthStart(new Date()).getTime()
  return {
    mode: paymentsMode(),
    payments: adminPayments,
    subscriptions,
    stats: {
      collectedThisMonth: adminPayments
        .filter((payment) => payment.group === "paid" && new Date(payment.date).getTime() >= since)
        .reduce((total, payment) => total + payment.amount, 0),
      activeSubscriptions: subscriptions.filter((subscription) => !subscription.canceled).length,
      canceling: subscriptions.filter((subscription) => subscription.canceled).length,
      pending: adminPayments.filter((payment) => payment.group === "pending").length,
    },
  }
}
