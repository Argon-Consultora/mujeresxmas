"use client"

import { Dialog } from "@base-ui/react/dialog"
import { useEffect, useState } from "react"

import { cancelMembership, type CancelState } from "@/app/actions/payments"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { PAYMENTS } from "@/content/pagos"
import { useFormAction } from "@/hooks/use-form-action"
import { cn } from "@/lib/utils"

const BUTTON_BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-wait disabled:opacity-60"

// Cancelar el plan pago desde la tarjeta de Mi cuenta. Pide confirmar en una ventana: el plan sigue
// hasta el vencimiento y después pasa a Inicio.
export function CancelSubscription({ planName, until }: { planName: string; until: string }) {
  const [open, setOpen] = useState(false)
  const [state, formAction, pending] = useFormAction<CancelState>(cancelMembership, { status: "idle" })
  const copy = PAYMENTS.cancel

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- responde al resultado de la acción
    if (state.status === "done") setOpen(false)
  }, [state])

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <Dialog.Trigger
        className={cn(
          BUTTON_BASE,
          "w-full text-primary-foreground/80 ring-1 ring-primary-foreground/25 hover:bg-primary-foreground/10 hover:text-primary-foreground sm:w-fit"
        )}
      >
        {copy.trigger}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-foreground/30 backdrop-blur-[3px] transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup className="fixed inset-x-3 top-1/2 z-[60] mx-auto w-auto max-w-md -translate-y-1/2 overflow-hidden rounded-xl bg-background text-foreground shadow-[0_24px_64px_-16px_rgb(26_26_26/0.4)] transition-[opacity,transform] duration-300 ease-premium outline-none data-[ending-style]:translate-y-[calc(-50%+1rem)] data-[ending-style]:opacity-0 data-[starting-style]:translate-y-[calc(-50%+1rem)] data-[starting-style]:opacity-0 motion-reduce:transition-none">
          <header className="flex items-start justify-between gap-4 border-b border-border/70 bg-mesh-soft p-5 sm:px-6">
            <Dialog.Title className="font-heading text-xl leading-tight font-semibold tracking-[-0.01em]">
              {copy.title}
            </Dialog.Title>
            <IconHoverArea className="inline-flex">
              <Dialog.Close
                aria-label="Cerrar"
                disabled={pending}
                className="-m-2 inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground/60 transition-colors outline-none hover:bg-foreground/[0.05] hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <HoverIcon name="x" size={18} />
              </Dialog.Close>
            </IconHoverArea>
          </header>

          <form action={formAction} className="flex flex-col gap-5 p-5 sm:px-6">
            <Dialog.Description className="text-sm leading-relaxed text-muted-foreground">
              {copy.text.replace("{plan}", planName).replace("{date}", until)}
            </Dialog.Description>

            {state.status === "error" && !pending && (
              <p role="alert" className="rounded-lg bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
                {state.message}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="submit"
                disabled={pending}
                className={cn(BUTTON_BASE, "ring-1 ring-border hover:bg-foreground/[0.04]")}
              >
                {pending ? copy.canceling : copy.confirm}
              </button>
              <Dialog.Close
                type="button"
                disabled={pending}
                className={cn(BUTTON_BASE, "bg-brand-strong font-semibold text-white hover:bg-brand-strong/90")}
              >
                {copy.keep}
              </Dialog.Close>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
