import type { Metadata } from "next"
import Image from "next/image"
import { Suspense } from "react"

import { CorreoArgentinoMark, KieroMark, PAQAR_LABEL } from "@/components/brand/partner-logos"
import { SessionCta } from "@/components/cta/session-cta"
import { KieroPricing, KieroPricingSkeleton } from "@/components/kiero/kiero-pricing"
import { cycleTone, IconBadge } from "@/components/icon-badge"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { KieroFeatures } from "@/components/kiero/kiero-features"
import { KieroPriceCallout } from "@/components/kiero/kiero-price-callout"
import { KieroHeroMockup } from "@/components/landing/kiero-store-mockup"
import { HEADING_CLASS, Pill, SectionHeading } from "@/components/landing/landing-ui"
import { HeroLights, ScreenClosing, ScreenSection } from "@/components/landing/screen"
import { BandBackdrop } from "@/components/page-band"
import { BlurFade } from "@/components/ui/blur-fade"
import { JOIN_HREF, ROUTES } from "@/config/navigation"
import { KIERO_PRICE_ARS } from "@/config/pricing"
import { KIERO_PAGE } from "@/content/kiero"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Kiero: tu tienda online gratis con el plan Crecer",
  description:
    "Kiero es la tienda online de Mujeres x Más: catálogo, pedidos, cobros online y envíos con Paq.ar para vender desde tus redes. Gratis con el plan Crecer.",
  alternates: { canonical: ROUTES.kiero },
}

// Sin sesión lleva a los planes (la tienda viene incluida a partir de Crecer); con sesión, a la activación.
function KieroCta() {
  return (
    <SessionCta
      className="w-full px-12 sm:w-auto"
      guest={{ href: JOIN_HREF, label: KIERO_PAGE.cta.guest }}
      member={{ href: ROUTES.kieroSolicitud, label: KIERO_PAGE.cta.member }}
    />
  )
}

// Paso del acompañamiento: foto alta con el número, el ícono y el texto sobre un velo
function StepCard({ step, index }: { step: (typeof KIERO_PAGE.steps)[number]; index: number }) {
  return (
    <IconHoverArea className="group relative isolate flex h-80 flex-col justify-between overflow-hidden rounded-xl p-5 text-white lg:h-full lg:p-6">
      <Image
        src={step.image}
        alt=""
        fill
        sizes="(min-width: 768px) 33vw, 100vw"
        className="-z-20 object-cover transition-transform duration-700 ease-premium group-hover:scale-105"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-primary/85 via-primary/30 to-transparent"
      />
      <div className="flex items-start justify-between gap-4">
        <span className="surface-light w-fit rounded-lg bg-background">
          <IconBadge tone={cycleTone(index)}>
            <HoverIcon name={step.icon} size={22} />
          </IconBadge>
        </span>
        <span className={cn(HEADING_CLASS, "text-6xl leading-none text-white/90")}>
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className={cn(HEADING_CLASS, "text-3xl lg:text-4xl")}>{step.title}</h3>
        <p className="text-base leading-snug text-pretty text-white/85">{step.text}</p>
      </div>
    </IconHoverArea>
  )
}

// Recorrido de compra: cuatro pasos numerados unidos por una línea (horizontal en compu, vertical en celular)
function BuyerFlow() {
  return (
    <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6">
      <span
        aria-hidden
        className="absolute top-6 bottom-6 left-6 w-px bg-linear-to-b from-brand-green/60 to-brand-soft md:top-6 md:right-[12%] md:bottom-auto md:left-[12%] md:h-px md:w-auto md:bg-linear-to-r"
      />
      {KIERO_PAGE.flow.map((step, index) => (
        <li key={step.title} className="relative min-w-0">
          <BlurFade inView delay={index * 0.08}>
            <IconHoverArea className="flex gap-4 md:flex-col md:items-center md:text-center">
              <span className="relative flex size-12 shrink-0 items-center justify-center rounded-lg bg-background shadow-[0_12px_28px_-16px_rgb(26_26_26/0.4)] ring-1 ring-foreground/[0.06]">
                <IconBadge tone={cycleTone(index)}>
                  <HoverIcon name={step.icon} size={22} />
                </IconBadge>
                <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-foreground font-heading text-[0.6875rem] font-bold text-background">
                  {index + 1}
                </span>
              </span>
              <span className="flex flex-col gap-1.5">
                <h3 className="font-heading text-xl leading-snug font-semibold">{step.title}</h3>
                <p className="max-w-xs text-base leading-relaxed text-pretty text-muted-foreground">{step.text}</p>
              </span>
            </IconHoverArea>
          </BlurFade>
        </li>
      ))}
    </ol>
  )
}

// Kiero con el estilo del inicio, una pantalla por bloque. Los textos son provisorios hasta tener
// el contenido de la clienta (ver src/content/kiero.ts).
export default function KieroPage() {
  return (
    <main className="relative flex flex-1 flex-col">
      <ScreenSection backdrop={<HeroLights />} innerClassName="pt-32 lg:pt-28">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-start">
            <BlurFade>
              <Pill className="bg-brand-strong text-brand-foreground">{KIERO_PAGE.eyebrow}</Pill>
            </BlurFade>
            <BlurFade delay={0.06}>
              <h1 className={cn(HEADING_CLASS, "mt-7")}>
                <span className="sr-only">{KIERO_PAGE.title}</span>
                <KieroMark className="h-16 sm:h-20 xl:h-24" />
              </h1>
            </BlurFade>
            <BlurFade delay={0.12}>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl">
                {KIERO_PAGE.description}
              </p>
            </BlurFade>
            <BlurFade delay={0.15}>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
                {KIERO_PAGE.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-center gap-2 text-base font-medium">
                    <HoverIcon name="check" size={16} className="text-brand-green-strong" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </BlurFade>
            <BlurFade delay={0.16}>
              <div className="mt-6 flex items-center gap-3 rounded-lg bg-background/80 py-2 pr-4 pl-3 ring-1 ring-foreground/[0.08]">
                <CorreoArgentinoMark />
                <span className="text-sm font-medium text-muted-foreground">{PAQAR_LABEL}</span>
              </div>
            </BlurFade>
            <BlurFade delay={0.18} className="mt-9 w-full sm:w-auto">
              <KieroCta />
            </BlurFade>
            <BlurFade delay={0.22} className="mt-6 w-full">
              <KieroPriceCallout />
            </BlurFade>
          </div>
          <KieroHeroMockup />
        </div>
      </ScreenSection>

      <ScreenSection backdrop={<BandBackdrop tone="soft" />}>
        <SectionHeading
          align="left"
          eyebrow={KIERO_PAGE.featuresEyebrow}
          title={KIERO_PAGE.featuresTitle}
          accent={KIERO_PAGE.featuresHighlight}
          description={KIERO_PAGE.featuresDescription}
        />
        <KieroFeatures />
      </ScreenSection>

      <ScreenSection>
        <SectionHeading title={KIERO_PAGE.flowTitle} accent={KIERO_PAGE.flowHighlight} className="lg:mb-16" />
        <BuyerFlow />
      </ScreenSection>

      <ScreenSection backdrop={<BandBackdrop tone="soft" />}>
        <SectionHeading title={KIERO_PAGE.stepsTitle} accent={KIERO_PAGE.stepsHighlight} className="lg:mb-12" />
        <ol className="grid gap-4 md:grid-cols-3 lg:h-[min(32rem,56svh)]">
          {KIERO_PAGE.steps.map((step, index) => (
            <li key={step.title} className="min-w-0">
              <BlurFade inView delay={index * 0.08} className="h-full">
                <StepCard step={step} index={index} />
              </BlurFade>
            </li>
          ))}
        </ol>
      </ScreenSection>

      <ScreenSection>
        <SectionHeading
          eyebrow={KIERO_PAGE.pricing.eyebrow}
          title={KIERO_PAGE.pricing.title}
          accent={KIERO_PAGE.pricing.highlight}
          description={KIERO_PAGE.pricing.description.replace("{kiero}", formatPrice(KIERO_PRICE_ARS))}
        />
        <Suspense fallback={<KieroPricingSkeleton />}>
          <KieroPricing />
        </Suspense>
      </ScreenSection>

      <ScreenClosing
        hand={KIERO_PAGE.closingHand}
        title={KIERO_PAGE.closingTitle}
        highlight={KIERO_PAGE.closingHighlight}
      >
        <KieroCta />
      </ScreenClosing>
    </main>
  )
}
