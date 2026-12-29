"use client"

import { startSubscription, type SubscribeState } from "@/app/actions/payments"
import { ShimmerSubmit } from "@/components/buttons/shimmer-submit"
import { PAYMENTS } from "@/content/pagos"
import { useFormAction } from "@/hooks/use-form-action"

// Botón "Suscribirme" de un plan pago: lleva al formulario de Pay per TIC. Si algo falla, el error
// queda debajo del botón.
export function SubscribeButton({ planId, testMode = false }: { planId: string; testMode?: boolean }) {
  const [state, formAction, pending] = useFormAction<SubscribeState>(startSubscription.bind(null, planId), {
    status: "idle",
  })
  return (
    <form action={formAction} className="flex flex-col gap-2">
      <ShimmerSubmit size="md" pending={pending} pendingLabel={PAYMENTS.subscribing} className="min-h-11 w-full">
        {PAYMENTS.subscribe}
      </ShimmerSubmit>
      {testMode && <p className="text-center text-xs leading-relaxed opacity-70">{PAYMENTS.testModeNote}</p>}
      {state.status === "error" && (
        <p role="alert" className="text-center text-sm text-destructive">
          {state.message}
        </p>
      )}
    </form>
  )
}
