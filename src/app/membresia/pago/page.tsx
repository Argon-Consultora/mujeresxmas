import type { Metadata } from "next"
import { Suspense } from "react"

import { PaymentResultView, type PaymentOutcome } from "@/components/payments/payment-result"
import { PLANS_ANCHOR, ROUTES } from "@/config/navigation"
import { confirmPayment, isPaidStatus } from "@/lib/payments"
import { listPlans } from "@/lib/plans"
import { getCurrentUser } from "@/lib/supabase/user"

export const metadata: Metadata = {
  title: "Pago",
  robots: { index: false },
}

const REJECTED = new Set(["rejected", "cancelled", "canceled", "error", "expired"])

// Vuelta del formulario de Pay per TIC (?pago=<id del sitio>). Confirma el estado con la API: si el
// aviso de pago todavía no llegó, el plan se activa igual acá.
export default function PagoPage({ searchParams }: PageProps<"/membresia/pago">) {
  return (
    <Suspense fallback={<PaymentSkeleton />}>
      <PaymentResult searchParams={searchParams} />
    </Suspense>
  )
}

async function PaymentResult({ searchParams }: Pick<PageProps<"/membresia/pago">, "searchParams">) {
  const { pago } = await searchParams
  const user = await getCurrentUser()
  const confirmed = typeof pago === "string" && pago ? await confirmPayment({ externalTransactionId: pago }) : null

  // Solo la dueña del pago ve su resultado
  const mine = confirmed && user && confirmed.userId === user.id ? confirmed : null
  const outcome: PaymentOutcome = !mine
    ? "unknown"
    : isPaidStatus(mine.status)
      ? "approved"
      : REJECTED.has(mine.status)
        ? "rejected"
        : "pending"
  const planName = mine ? ((await listPlans())?.find((plan) => plan.id === mine.planId)?.name ?? "") : ""
  const plansHref = `${ROUTES.membresia}#${PLANS_ANCHOR}`
  const primaryHref = {
    approved: ROUTES.miCuenta,
    pending: `${ROUTES.membresiaPago}?pago=${pago}`,
    rejected: plansHref,
    unknown: plansHref,
  }[outcome]

  return (
    <PaymentResultView
      outcome={outcome}
      payment={mine ? { planName, amount: mine.amount, createdAt: mine.createdAt } : null}
      primaryHref={primaryHref}
      secondaryHref={ROUTES.miCuenta}
    />
  )
}

function PaymentSkeleton() {
  return (
    <main className="flex min-h-svh items-center justify-center px-4 pt-28">
      <div aria-hidden className="h-[28rem] w-full max-w-xl animate-pulse rounded-xl bg-muted" />
    </main>
  )
}
