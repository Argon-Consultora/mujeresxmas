import { ShimmerLink } from "@/components/buttons/shimmer-link"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { ArrowLink, DarkBackdrop } from "@/components/landing/landing-ui"
import { BlurFade } from "@/components/ui/blur-fade"
import { JOIN_HREF } from "@/config/navigation"
import { KIERO_PRICE_ARS } from "@/config/pricing"
import { KIERO_PAGE } from "@/content/kiero"
import { formatPrice } from "@/lib/format"
import { parsePlanFeature } from "@/lib/plan-features"
import { listPlans, type Plan } from "@/lib/plans"
import { cn } from "@/lib/utils"

const { pricing } = KIERO_PAGE

const WHITE_CARD =
  "bg-background ring-1 ring-foreground/[0.08] shadow-[0_1px_2px_rgb(26_26_26/0.04),0_16px_40px_-20px_rgb(26_26_26/0.18)]"

// Beneficios que ya dice "Kiero incluida" (la tienda online) y no se repiten
const INCLUDED_PATTERN = /kiero|tienda en l[ií]nea|tienda online/i

// Cuántos beneficios del plan se muestran, además de "Kiero incluida"
const MAX_FEATURES = 3

function Price({ value, dark }: { value: number | null; dark?: boolean }) {
  return (
    <p className="flex items-baseline gap-1.5">
      <span className="font-heading text-[2.5rem] leading-none font-semibold tracking-[-0.03em]">
        {value === null ? pricing.unavailable : formatPrice(value)}
      </span>
      {value !== null && (
        <span className={cn("text-sm", dark ? "text-white/60" : "text-muted-foreground")}>{pricing.perMonth}</span>
      )}
    </p>
  )
}

function Check({ text, dark, muted }: { text: string; dark?: boolean; muted?: boolean }) {
  return (
    <li className={cn("flex items-start gap-3 text-[15px] leading-snug", dark && "text-white/85")}>
      <span
        className={cn(
          "mt-px flex size-5 shrink-0 items-center justify-center rounded-md",
          muted
            ? "bg-foreground/[0.06] text-muted-foreground"
            : dark
              ? "bg-brand-green/20 text-brand-green"
              : "bg-brand-green/18 text-brand-green-strong"
        )}
      >
        <HoverIcon name="check" size={13} />
      </span>
      {text}
    </li>
  )
}

// Rótulo destacado "Kiero incluida", con el punto naranja de los beneficios destacados de los planes
function IncludedRow({ dark }: { dark: boolean }) {
  return (
    <li
      className={cn(
        "-mx-1 flex items-center gap-3 rounded-lg p-3 font-heading text-[15px] leading-snug font-semibold ring-1",
        dark ? "bg-brand/15 ring-brand/40" : "bg-brand/8 ring-brand/25"
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand text-brand-foreground">
        <HoverIcon name="sparkles" size={15} />
      </span>
      {pricing.included}
    </li>
  )
}

// Kiero contratada sola: tarjeta blanca y sobria, como punto de comparación
function StandaloneCard() {
  return (
    <IconHoverArea className={cn("flex h-full flex-col rounded-xl p-6", WHITE_CARD)}>
      <h3 className="font-heading text-sm leading-none font-bold tracking-[0.12em] text-muted-foreground uppercase">
        {pricing.standalone.name}
      </h3>
      <p className="mt-3 text-[15px] leading-relaxed text-pretty text-muted-foreground">{pricing.standalone.text}</p>
      <div className="mt-5">
        <Price value={KIERO_PRICE_ARS} />
      </div>
      <ul className="mt-5 flex flex-col gap-2.5 border-t border-foreground/[0.08] pt-5">
        {pricing.standalone.features.map((feature) => (
          <Check key={feature} text={feature} muted />
        ))}
      </ul>
    </IconHoverArea>
  )
}

// Plan que incluye Kiero. El destacado va en negro con la textura de las franjas oscuras y muestra
// cuánto se ahorra frente a Kiero sola.
function PlanCard({ plan }: { plan: Plan }) {
  const dark = plan.id === pricing.featuredPlanId
  const savings = plan.priceArs === null ? 0 : KIERO_PRICE_ARS - plan.priceArs
  const features = plan.features
    .map(parsePlanFeature)
    .filter((feature) => !INCLUDED_PATTERN.test(feature.text))
    .slice(0, MAX_FEATURES)
  return (
    <IconHoverArea
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-xl p-6",
        dark
          ? "surface-dark isolate bg-primary text-primary-foreground shadow-[0_28px_60px_-28px_rgb(26_26_26/0.6)]"
          : WHITE_CARD
      )}
    >
      {dark && <DarkBackdrop />}
      <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-brand-green" />
      <div className="flex items-center justify-between gap-3">
        <h3
          className={cn(
            "font-heading text-sm leading-none font-bold tracking-[0.12em] uppercase",
            dark ? "text-brand-green" : "text-brand-green-strong"
          )}
        >
          {plan.name}
        </h3>
        {dark && (
          <span className="rounded-md bg-brand-green/20 px-2.5 py-1 font-heading text-xs font-semibold tracking-[0.06em] text-brand-green uppercase">
            {pricing.featured}
          </span>
        )}
      </div>
      {plan.description && (
        <p
          className={cn(
            "mt-3 text-[15px] leading-relaxed text-pretty",
            dark ? "text-white/70" : "text-muted-foreground"
          )}
        >
          {plan.description}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Price value={plan.priceArs} dark={dark} />
        {savings > 0 && (
          <span className="rounded-md bg-brand-strong px-2.5 py-1 text-sm font-semibold text-white">
            {pricing.savings.replace("{monto}", formatPrice(savings))}
          </span>
        )}
      </div>
      <ul
        className={cn(
          "mt-5 flex flex-col gap-2.5 border-t pt-5",
          dark ? "border-white/12" : "border-foreground/[0.08]"
        )}
      >
        <IncludedRow dark={dark} />
        {features.map((feature) => (
          <Check key={feature.text} text={feature.text} dark={dark} />
        ))}
      </ul>
      <div className="mt-auto pt-6">
        {dark ? (
          <ShimmerLink href={JOIN_HREF} className="w-full">
            {pricing.planCta}
          </ShimmerLink>
        ) : (
          <ArrowLink href={JOIN_HREF}>{pricing.planCta}</ArrowLink>
        )}
      </div>
    </IconHoverArea>
  )
}

// Comparación de precio: Kiero sola contra los planes que la incluyen. Los precios y beneficios de
// los planes salen de la base (se editan desde el panel). Va dentro de <Suspense>.
export async function KieroPricing() {
  const plans = await listPlans()
  const included = pricing.planIds
    .map((id) => plans?.find((plan) => plan.id === id && plan.isActive))
    .filter((plan): plan is Plan => Boolean(plan))
  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-stretch gap-5 md:grid-cols-3">
      <BlurFade inView className="h-full min-w-0">
        <StandaloneCard />
      </BlurFade>
      {included.map((plan, index) => (
        <BlurFade key={plan.id} inView delay={0.08 + index * 0.08} className="h-full min-w-0">
          <PlanCard plan={plan} />
        </BlurFade>
      ))}
    </div>
  )
}

export function KieroPricingSkeleton() {
  return <div aria-hidden className="mx-auto h-[30rem] w-full max-w-6xl animate-pulse rounded-xl bg-muted" />
}
