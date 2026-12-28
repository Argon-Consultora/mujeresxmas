import Image from "next/image"
import Link from "next/link"

import { BrandCard } from "@/components/account/account-card"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { HEADING_CLASS, SampleTag } from "@/components/landing/landing-ui"
import { BlurFade } from "@/components/ui/blur-fade"
import { ROUTES } from "@/config/navigation"
import { cn } from "@/lib/utils"
import { durationLabel, halfLabel, periodLabel, type WellnessCardData } from "@/lib/wellness-shared"

const proposalHref = (slug: string) => `${ROUTES.propuestasBienestar}/${slug}`

const CARD_LINK_CLASS = "group block h-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/40"

// Foto del video con el botón de reproducir y la duración
function Cover({
  proposal,
  sizes,
  priority,
  className,
}: {
  proposal: WellnessCardData
  sizes: string
  priority?: boolean
  className?: string
}) {
  return (
    <span className={cn("relative block aspect-video overflow-hidden rounded-lg bg-foreground/[0.04]", className)}>
      {proposal.coverUrl && (
        <Image
          src={proposal.coverUrl}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          // Las portadas privadas llegan con un link firmado distinto cada vez: no pasan por el
          // optimizador de imágenes (el panel ya las sube comprimidas)
          unoptimized={proposal.coverUrl.startsWith("http")}
          className="object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.03]"
        />
      )}
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-primary/55 via-transparent to-transparent" />
      <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 text-sm font-medium text-white">
        <span className="flex size-11 items-center justify-center rounded-lg bg-background text-brand-pink-strong shadow-[0_6px_16px_-8px_rgb(26_26_26/0.5)]">
          <HoverIcon name="play" size={18} />
        </span>
        {proposal.videoSeconds && (
          <span className="rounded-md bg-primary/75 px-2.5 py-1">{durationLabel(proposal.videoSeconds)}</span>
        )}
      </span>
    </span>
  )
}

function PeriodTag({ children }: { children: React.ReactNode }) {
  return <span className="w-fit rounded-md bg-brand-soft/60 px-2.5 py-1 text-[13px] font-medium">{children}</span>
}

// La propuesta de esta quincena: la foto grande a la izquierda y el texto al lado
export function FeaturedProposalCard({ proposal }: { proposal: WellnessCardData }) {
  return (
    <IconHoverArea>
      <BlurFade>
        <Link href={proposalHref(proposal.slug)} className={CARD_LINK_CLASS}>
          <BrandCard contentClassName="grid gap-6 p-3 sm:p-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10">
            <Cover proposal={proposal} sizes="(min-width: 1024px) 50rem, 100vw" priority />
            <span className="flex min-w-0 flex-col items-start justify-center gap-5 px-2 pb-4 lg:py-6 lg:pr-8 lg:pl-0">
              <PeriodTag>{periodLabel(proposal.period)}</PeriodTag>
              <span
                className={cn(
                  HEADING_CLASS,
                  "text-3xl leading-[1.08] [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-brand-green-strong sm:text-4xl xl:text-5xl"
                )}
              >
                {proposal.title}
              </span>
              <span className="text-lg leading-relaxed text-pretty text-muted-foreground">{proposal.summary}</span>
              <span className="text-[15px] font-medium">{proposal.professional}</span>
              <span className="mt-1 inline-flex items-center gap-2 text-[15px] font-semibold underline-offset-4 group-hover:underline">
                Ver el video y la actividad
                <HoverIcon name="arrow-right" size={16} />
              </span>
            </span>
          </BrandCard>
        </Link>
      </BlurFade>
    </IconHoverArea>
  )
}

export function ProposalCard({ proposal, index = 0 }: { proposal: WellnessCardData; index?: number }) {
  return (
    <IconHoverArea className="min-w-0">
      <BlurFade delay={(index % 3) * 0.06} inView className="h-full">
        <Link href={proposalHref(proposal.slug)} className={CARD_LINK_CLASS}>
          <BrandCard contentClassName="flex flex-col gap-5 p-3 pb-6 sm:p-4 sm:pb-6">
            <Cover proposal={proposal} sizes="(min-width: 1024px) 32rem, (min-width: 640px) 50vw, 100vw" />
            <span className="flex flex-1 flex-col items-start gap-3 px-2">
              <span className="flex flex-wrap items-center gap-2">
                <PeriodTag>{halfLabel(proposal.period)}</PeriodTag>
                {proposal.sample && <SampleTag />}
              </span>
              <span className="font-heading text-xl leading-snug font-semibold tracking-[-0.01em] text-balance [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-brand-green-strong sm:text-2xl">
                {proposal.title}
              </span>
              <span className="line-clamp-2 text-[15px] leading-relaxed text-pretty text-muted-foreground">
                {proposal.summary}
              </span>
              <span className="mt-auto text-sm font-medium">{proposal.professional}</span>
            </span>
          </BrandCard>
        </Link>
      </BlurFade>
    </IconHoverArea>
  )
}
