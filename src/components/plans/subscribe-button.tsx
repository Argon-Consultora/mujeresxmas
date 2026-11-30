"use client"

import { useActionState } from "react"

import { startSubscription, type SubscribeState } from "@/app/actions/payments"
import { ShimmerSubmit } from "@/components/buttons/shimmer-submit"
import { PAYMENTS } from "@/content/pagos"

// Botón "Suscribirme" de un plan pago: lleva al formulario de Pay per TIC. Si algo falla, el error
// queda debajo del botón.
export function SubscribeButton({ planId }: { planId: string }) {
  const [state, formAction, pending] = useActionState<SubscribeState>(startSubscription.bind(null, planId), {
    status: "idle",
  })
  return (
    <form action={formAction} className="flex flex-col gap-2">
      <ShimmerSubmit size="md" pending={pending} pendingLabel={PAYMENTS.subscribing} className="min-h-11 w-full">
        {PAYMENTS.subscribe}
      </ShimmerSubmit>
      {state.status === "error" && (
        <p role="alert" className="text-center text-sm text-destructive">
          {state.message}
        </p>
      )}
    </form>
  )
}
