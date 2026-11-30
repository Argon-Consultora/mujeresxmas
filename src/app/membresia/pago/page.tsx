import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthShell } from "@/components/auth/auth-shell"
import { HoverRevealLink } from "@/components/buttons/hover-reveal-link"
import { ShimmerLink } from "@/components/buttons/shimmer-link"
import { BrandHighlight } from "@/components/page-hero"
import { PLANS_ANCHOR, ROUTES } from "@/config/navigation"
import { PAYMENTS } from "@/content/pagos"
import { isPaidStatus, confirmPayment } from "@/lib/payments"
import { listPlans } from "@/lib/plans"
import { getCurrentUser } from "@/lib/supabase/user"

export const metadata: Metadata = {
  title: "Pago",
  robots: { index: false },
}

type Outcome = keyof typeof PAYMENTS.result

const REJECTED = new Set(["rejected", "cancelled", "canceled", "error", "expired"])

// Vuelta del formulario de Pay per TIC (?pago=<id del sitio>). Confirma el estado con la API: si el
// aviso de pago todavía no llegó, el plan se activa igual acá.
export default function PagoPage({ searchParams }: PageProps<"/membresia/pago">) {
  return (
    <Suspense fallback={<AuthShell title="Revisando tu pago…">{null}</AuthShell>}>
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
  const outcome: Outcome = !mine
    ? "unknown"
    : isPaidStatus(mine.status)
      ? "approved"
      : REJECTED.has(mine.status)
        ? "rejected"
        : "pending"
  const planName = mine ? ((await listPlans())?.find((plan) => plan.id === mine.planId)?.name ?? "") : ""
  const copy = PAYMENTS.result[outcome]
  const plansHref = `${ROUTES.membresia}#${PLANS_ANCHOR}`

  return (
    <AuthShell
      eyebrow={copy.eyebrow}
      title={
        <>
          {copy.title} <BrandHighlight>{copy.highlight.replace("{plan}", planName)}</BrandHighlight>
        </>
      }
      description={copy.text}
    >
      <div className="flex flex-col gap-3">
        {outcome === "approved" && (
          <ShimmerLink href={ROUTES.miCuenta} size="md" className="h-12 w-full">
            {copy.cta}
          </ShimmerLink>
        )}
        {outcome === "pending" && (
          <ShimmerLink href={`${ROUTES.membresiaPago}?pago=${pago}`} size="md" className="h-12 w-full">
            {copy.cta}
          </ShimmerLink>
        )}
        {(outcome === "rejected" || outcome === "unknown") && (
          <ShimmerLink href={plansHref} size="md" className="h-12 w-full">
            {copy.cta}
          </ShimmerLink>
        )}
        {outcome !== "approved" && (
          <HoverRevealLink href={ROUTES.miCuenta} size="md" className="h-12 w-full">
            Ir a mi cuenta
          </HoverRevealLink>
        )}
      </div>
    </AuthShell>
  )
}
