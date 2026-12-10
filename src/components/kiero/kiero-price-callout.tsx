import { HoverIcon } from "@/components/icons/hover-icon"
import { DarkBackdrop } from "@/components/landing/landing-ui"
import { KIERO_PRICE_ARS } from "@/config/pricing"
import { KIERO_PAGE } from "@/content/kiero"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

const { priceCallout: copy } = KIERO_PAGE

const BOX_CLASS =
  "w-full max-w-md min-w-0 rounded-xl bg-background p-4 shadow-[0_18px_40px_-24px_rgb(26_26_26/0.35)] ring-1 ring-foreground/[0.08] sm:p-5"

const LABEL_CLASS =
  "font-heading text-[0.6875rem] leading-none font-bold tracking-[0.08em] uppercase sm:text-xs sm:tracking-[0.12em]"

// Kiero sin membresía, tachado: el punto de comparación
function Without() {
  return (
    <div className="flex flex-col gap-2">
      <span className={cn(LABEL_CLASS, "text-muted-foreground")}>{copy.without}</span>
      <span className="flex items-baseline gap-1 text-muted-foreground">
        <span className="font-heading text-xl leading-none font-semibold line-through decoration-brand decoration-2 sm:text-2xl">
          {formatPrice(KIERO_PRICE_ARS)}
        </span>
        <span className="text-xs">{copy.perMonth}</span>
      </span>
    </div>
  )
}

// Con el plan Crecer, Kiero es gratis: se ahorra el precio entero de Kiero sola
const SAVINGS = KIERO_PRICE_ARS

function Callout() {
  return (
    <div className={BOX_CLASS}>
      <div className="flex items-center gap-2.5 sm:gap-5">
        <Without />
        <HoverIcon name="arrow-right" size={18} className="shrink-0 text-muted-foreground" />
        <div className="flex flex-col gap-2">
          <span className={cn(LABEL_CLASS, "text-brand-green-strong")}>{copy.withPlan}</span>
          <span className="flex items-baseline gap-1">
            <span className="font-heading text-[1.625rem] leading-none font-bold tracking-[-0.03em] sm:text-[2rem]">
              {copy.free}
            </span>
            <span className="text-xs text-muted-foreground">{copy.perMonth}</span>
          </span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-foreground/[0.08] pt-4">
        <span className="flex items-center gap-1.5 rounded-md bg-brand-green/18 px-2.5 py-1 text-sm font-semibold text-brand-green-strong">
          <HoverIcon name="check" size={14} />
          {copy.included}
        </span>
        <span className="rounded-md bg-brand-strong px-2.5 py-1 text-sm font-semibold text-white">
          {copy.savings.replace("{monto}", formatPrice(SAVINGS))}
        </span>
      </div>
    </div>
  )
}

const BAR_CLASS =
  "surface-dark relative isolate overflow-hidden rounded-xl bg-primary px-5 py-6 text-primary-foreground shadow-[0_28px_60px_-28px_rgb(26_26_26/0.6)] sm:px-8 lg:py-7"

function Bar({ actions }: { actions: React.ReactNode }) {
  return (
    <div className={BAR_CLASS}>
      <DarkBackdrop />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex flex-col gap-2">
              <span className={cn(LABEL_CLASS, "text-white/55")}>{copy.without}</span>
              <span className="flex items-baseline gap-1 text-white/55">
                <span className="font-heading text-xl leading-none font-semibold line-through decoration-brand decoration-2 sm:text-2xl">
                  {formatPrice(KIERO_PRICE_ARS)}
                </span>
                <span className="text-xs">{copy.perMonth}</span>
              </span>
            </div>
            <HoverIcon name="arrow-right" size={20} className="shrink-0 text-white/40" />
            <div className="flex flex-col gap-2">
              <span className={cn(LABEL_CLASS, "text-brand-soft")}>{copy.withPlan}</span>
              <span className="flex items-baseline gap-1">
                <span className="font-heading text-[2rem] leading-none font-bold tracking-[-0.03em] sm:text-[2.5rem]">
                  {copy.free}
                </span>
                <span className="text-xs text-white/55">{copy.perMonth}</span>
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-start sm:border-l sm:border-white/12 sm:pl-8">
            <span className="flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-sm font-semibold text-white">
              <HoverIcon name="check" size={14} />
              {copy.included}
            </span>
            <span className="rounded-md bg-brand-strong px-2.5 py-1 text-sm font-semibold text-white">
              {copy.savings.replace("{monto}", formatPrice(SAVINGS))}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">{actions}</div>
      </div>
    </div>
  )
}

// Barra oscura a todo el ancho con la misma comparación y las acciones a la derecha (franja del inicio)
export function KieroPriceBar({ actions, className }: { actions: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Bar actions={actions} />
    </div>
  )
}

// Recuadro de precio: Kiero sin membresía (tachado) contra el plan Crecer, que la incluye gratis, y
// cuánto se ahorra.
export function KieroPriceCallout({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Callout />
    </div>
  )
}
