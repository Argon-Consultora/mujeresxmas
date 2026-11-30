import { HoverRevealLink } from "@/components/buttons/hover-reveal-link"
import { ShimmerLink } from "@/components/buttons/shimmer-link"
import { IconBadge, type IconBadgeTone } from "@/components/icon-badge"
import { HoverIcon, IconHoverArea, type IconName } from "@/components/icons/hover-icon"
import { HEADING_CLASS, Pill } from "@/components/landing/landing-ui"
import { HeroLights } from "@/components/landing/screen"
import { BlurFade } from "@/components/ui/blur-fade"
import { PAYMENTS } from "@/content/pagos"
import { formatPrice, formatShortDate } from "@/lib/format"
import { cn } from "@/lib/utils"

export type PaymentOutcome = keyof typeof PAYMENTS.result

// Color, ícono y franja de arriba de cada resultado
const LOOK: Record<PaymentOutcome, { tone: IconBadgeTone; icon: IconName; strip: string; pill: string }> = {
  approved: {
    tone: "green",
    icon: "circle-check",
    strip: "bg-brand-green",
    pill: "bg-brand-green/15 text-brand-green-strong",
  },
  pending: { tone: "brand", icon: "clock", strip: "bg-brand", pill: "bg-brand/12 text-brand-strong" },
  rejected: { tone: "pink", icon: "x", strip: "bg-brand-soft", pill: "bg-brand-soft/45 text-brand-pink-strong" },
  unknown: {
    tone: "pink",
    icon: "badge-alert",
    strip: "bg-brand-soft",
    pill: "bg-brand-soft/45 text-brand-pink-strong",
  },
}

type PaymentResultViewProps = {
  outcome: PaymentOutcome
  // Detalle del pago (sin pago encontrado, no se muestra)
  payment: { planName: string; amount: number; createdAt: string } | null
  primaryHref: string
  secondaryHref: string
}

// Resultado de un pago con Pay per TIC: tarjeta centrada con el estado, el detalle del pago y, si se
// aprobó, los próximos pasos.
export function PaymentResultView({ outcome, payment, primaryHref, secondaryHref }: PaymentResultViewProps) {
  const copy = PAYMENTS.result[outcome]
  const look = LOOK[outcome]
  const planName = payment?.planName ?? ""

  return (
    <main className="relative flex flex-1 flex-col">
      <section className="relative isolate flex min-h-svh items-center justify-center overflow-hidden px-4 pt-28 pb-16 sm:pt-32">
        <HeroLights />

        <BlurFade className="w-full max-w-xl">
          <article className="overflow-hidden rounded-xl bg-background shadow-[0_24px_64px_-24px_rgb(26_26_26/0.28)] ring-1 ring-border/70">
            <div aria-hidden className={cn("h-1.5", look.strip)} />

            <header className="flex flex-col items-center px-6 pt-10 pb-8 text-center sm:px-10">
              <IconBadge tone={look.tone} size="lg" className="size-16">
                <HoverIcon name={look.icon} size={28} autoPlay />
              </IconBadge>
              <Pill className={cn("mt-6", look.pill)}>{copy.eyebrow}</Pill>
              <h1 className={cn(HEADING_CLASS, "mt-4 text-4xl leading-[1.05] sm:text-5xl")}>
                {copy.title}{" "}
                {/* Subrayado fijo: el animado (BrandHighlight) se dibuja antes de que la tarjeta termine de entrar y queda corrido */}
                <span className="underline decoration-brand decoration-[3px] underline-offset-[0.14em]">
                  {copy.highlight.replace("{plan}", planName)}
                </span>
              </h1>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-pretty text-muted-foreground">{copy.text}</p>
            </header>

            {payment && (
              <dl className="mx-6 grid grid-cols-2 gap-x-6 gap-y-4 rounded-lg bg-foreground/[0.03] px-5 py-4 text-sm sm:mx-10">
                <SummaryItem label={PAYMENTS.summary.plan}>{payment.planName}</SummaryItem>
                <SummaryItem label={PAYMENTS.summary.amount}>
                  {formatPrice(payment.amount)}{" "}
                  <span className="font-normal text-muted-foreground">{PAYMENTS.summary.perMonth}</span>
                </SummaryItem>
                <SummaryItem label={PAYMENTS.summary.date}>{formatShortDate(payment.createdAt)}</SummaryItem>
                <SummaryItem label={PAYMENTS.summary.status}>
                  <span className={cn("inline-flex h-6 items-center rounded-md px-2 text-xs font-semibold", look.pill)}>
                    {copy.status}
                  </span>
                </SummaryItem>
              </dl>
            )}

            {outcome === "approved" && (
              <section className="px-6 pt-8 sm:px-10">
                <h2 className="font-heading text-sm font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  {PAYMENTS.nextSteps.title}
                </h2>
                <ul className="mt-4 flex flex-col gap-4">
                  {PAYMENTS.nextSteps.items.map((step, index) => (
                    <IconHoverArea key={step.title} className="flex items-start gap-3.5">
                      <IconBadge tone={(["brand", "green", "pink"] as const)[index % 3]} size="sm">
                        <HoverIcon name={step.icon} size={18} />
                      </IconBadge>
                      <div className="min-w-0">
                        <p className="font-medium">{step.title}</p>
                        <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{step.text}</p>
                      </div>
                    </IconHoverArea>
                  ))}
                </ul>
              </section>
            )}

            <footer className="flex flex-col gap-3 px-6 pt-8 pb-8 sm:flex-row sm:px-10 sm:pb-10">
              <ShimmerLink href={primaryHref} size="md" className="h-12 w-full sm:flex-1">
                {copy.cta}
              </ShimmerLink>
              {outcome !== "approved" && (
                <HoverRevealLink href={secondaryHref} size="md" className="h-12 w-full sm:flex-1">
                  {PAYMENTS.secondaryCta}
                </HoverRevealLink>
              )}
            </footer>
          </article>
        </BlurFade>
      </section>
    </main>
  )
}

function SummaryItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 truncate font-medium">{children}</dd>
    </div>
  )
}
