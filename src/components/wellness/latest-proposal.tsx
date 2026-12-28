import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"

import { HoverRevealLink } from "@/components/buttons/hover-reveal-link"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { HEADING_CLASS } from "@/components/landing/landing-ui"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { BlurFade } from "@/components/ui/blur-fade"
import { DotPattern } from "@/components/ui/dot-pattern"
import { BreathingRings } from "@/components/wellness/breathing-rings"
import { ROUTES } from "@/config/navigation"
import { cn } from "@/lib/utils"
import { listProposals } from "@/lib/wellness"
import { durationLabel, halfLabel, periodLabel, type WellnessCardData } from "@/lib/wellness-shared"

// Acceso al espacio de Bienestar: la propuesta más nueva como afiche y, al costado, las anteriores
// (en el celular, una fila que se desliza). Si no hay ninguna que esta persona pueda ver (por
// ejemplo, sin sesión), no aparece nada.

const PREVIOUS = 3

const proposalHref = (slug: string) => `${ROUTES.propuestasBienestar}/${slug}`

// Las portadas privadas llegan con un link firmado: no pasan por el optimizador de imágenes
function CoverImage({ proposal, sizes, className }: { proposal: WellnessCardData; sizes: string; className?: string }) {
  if (!proposal.coverUrl) return null
  return (
    <Image
      src={proposal.coverUrl}
      alt=""
      fill
      sizes={sizes}
      unoptimized={proposal.coverUrl.startsWith("http")}
      className={cn("object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.04]", className)}
    />
  )
}

// La más nueva: la foto a todo el recuadro con velo negro y el título encima
function Poster({ proposal, wide }: { proposal: WellnessCardData; wide: boolean }) {
  return (
    <IconHoverArea className="h-full">
      <Link
        href={proposalHref(proposal.slug)}
        className={cn(
          "group relative isolate flex h-full min-h-[27rem] flex-col justify-end overflow-hidden rounded-xl bg-primary p-5 text-white shadow-[0_32px_64px_-28px_rgb(26_26_26/0.6)] outline-none focus-visible:ring-3 focus-visible:ring-ring/40 sm:p-8 lg:min-h-[32rem]",
          wide && "lg:min-h-[34rem]"
        )}
      >
        <CoverImage proposal={proposal} sizes="(min-width: 1024px) 56rem, 100vw" className="-z-10 object-top" />
        <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-primary via-primary/55 to-primary/5" />

        <span className="absolute inset-x-5 top-5 flex items-center justify-between gap-3 text-sm font-medium sm:inset-x-8 sm:top-8">
          <span className="rounded-md bg-background px-3 py-1.5 text-foreground">Nueva</span>
          {proposal.videoSeconds && (
            <span className="rounded-md bg-primary/75 px-2.5 py-1.5">{durationLabel(proposal.videoSeconds)}</span>
          )}
        </span>

        <span className="text-sm font-medium text-brand-soft sm:text-base">{periodLabel(proposal.period)}</span>
        <span
          className={cn(
            HEADING_CLASS,
            "mt-2 max-w-2xl text-3xl leading-[1.05] [overflow-wrap:anywhere] sm:text-5xl xl:text-6xl"
          )}
        >
          {proposal.title}
        </span>
        {proposal.summary && (
          <span className="mt-3 max-w-xl leading-relaxed text-pretty text-white/85 sm:text-lg">{proposal.summary}</span>
        )}
        <span className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <span className="inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-brand-strong px-5 font-semibold transition-opacity group-hover:opacity-90">
            <HoverIcon name="play" size={18} />
            Ver el video
          </span>
          {proposal.professional && <span className="text-[15px] text-white/85">con {proposal.professional}</span>}
        </span>
      </Link>
    </IconHoverArea>
  )
}

// Una anterior: miniatura y título. En el celular es una tarjeta angosta de la fila.
function PreviousItem({ proposal }: { proposal: WellnessCardData }) {
  return (
    <li className="w-[15rem] shrink-0 snap-start lg:w-auto lg:flex-1">
      <IconHoverArea className="h-full">
        <Link
          href={proposalHref(proposal.slug)}
          className="group flex h-full flex-col gap-3 rounded-lg bg-background p-2.5 shadow-[0_12px_28px_-18px_rgb(26_26_26/0.4)] transition-transform duration-500 ease-premium outline-none hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/40 lg:flex-row lg:items-center lg:gap-4"
        >
          <span className="relative block aspect-video shrink-0 overflow-hidden rounded-md bg-foreground/[0.05] lg:w-40">
            <CoverImage proposal={proposal} sizes="15rem" />
            <span className="absolute bottom-2 left-2 flex size-8 items-center justify-center rounded-md bg-background text-brand-pink-strong">
              <HoverIcon name="play" size={14} />
            </span>
          </span>
          <span className="min-w-0 px-1 pb-1 lg:p-0 lg:pr-2">
            <span className="block text-[13px] text-muted-foreground">{halfLabel(proposal.period)}</span>
            <span className="mt-1 line-clamp-2 font-heading text-base leading-snug font-semibold [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-brand-green-strong xl:text-lg">
              {proposal.title}
            </span>
          </span>
        </Link>
      </IconHoverArea>
    </li>
  )
}

async function Showcase({ boxed }: { boxed: boolean }) {
  const [latest, ...rest] = (await listProposals()) ?? []
  if (!latest) return null
  const previous = rest.slice(0, PREVIOUS)

  return (
    <section
      aria-labelledby="propuestas-bienestar"
      className={cn("relative isolate overflow-hidden", boxed && "mt-6 rounded-xl md:mt-10")}
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-linear-to-br from-brand-green/35 via-brand-soft/30 to-brand-soft/70" />
        <DotPattern
          width={22}
          height={22}
          cr={1.2}
          className="text-brand-pink-strong/20 [mask-image:radial-gradient(70%_70%_at_50%_30%,white,transparent)]"
        />
        <BreathingRings className="-top-44 -right-32 w-[24rem] opacity-60 md:-top-64 md:-right-20 md:w-[36rem]" />
      </div>

      <div className={cn(boxed ? "p-5 sm:p-8 lg:p-10" : cn(PAGE_WIDTH_CLASS, "py-16 md:py-24"))}>
        <BlurFade inView className="mb-8 md:mb-10">
          <p className="font-hand text-3xl leading-none font-semibold text-brand-green-strong sm:text-4xl">
            Un momento para vos
          </p>
          <h2
            id="propuestas-bienestar"
            className={cn(HEADING_CLASS, "mt-3 max-w-3xl text-4xl leading-[1.05] sm:text-5xl", !boxed && "lg:text-6xl")}
          >
            Cada quincena, algo nuevo
          </h2>
        </BlurFade>

        <div
          className={cn(
            "grid grid-cols-[minmax(0,1fr)] gap-6",
            previous.length > 0 && "lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]"
          )}
        >
          <BlurFade inView delay={0.08} className="h-full">
            <Poster proposal={latest} wide={!previous.length} />
          </BlurFade>

          {previous.length > 0 && (
            <BlurFade inView delay={0.16} className="flex h-full min-w-0 flex-col gap-4">
              <h3 className="font-heading text-xl font-semibold">También podés ver</h3>
              {/* La fila llega hasta el borde de la pantalla: la tarjeta cortada muestra que hay más */}
              <ul className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:flex-1 lg:flex-col lg:overflow-visible lg:p-0">
                {previous.map((proposal) => (
                  <PreviousItem key={proposal.slug} proposal={proposal} />
                ))}
              </ul>
              <HoverRevealLink href={ROUTES.propuestasBienestar} size="md" className="w-full">
                Ver las {rest.length + 1} propuestas
              </HoverRevealLink>
            </BlurFade>
          )}
        </div>
      </div>
    </section>
  )
}

// En la página del pilar, debajo de la portada: franja a todo el ancho
export function PillarProposal() {
  return (
    <Suspense fallback={null}>
      <Showcase boxed={false} />
    </Suspense>
  )
}

// En Mi cuenta, debajo de la membresía y los avisos: recuadro
export function AccountProposal() {
  return (
    <Suspense fallback={null}>
      <Showcase boxed />
    </Suspense>
  )
}
