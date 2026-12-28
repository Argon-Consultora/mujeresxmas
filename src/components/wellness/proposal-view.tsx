import { AccountCard } from "@/components/account/account-card"
import { IconBadge } from "@/components/icon-badge"
import { HoverIcon, IconHoverArea, type IconName } from "@/components/icons/hover-icon"
import { HEADING_CLASS, Pill, SampleTag } from "@/components/landing/landing-ui"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { pillLinkVariants } from "@/components/pill-link"
import { BlurFade } from "@/components/ui/blur-fade"
import { DotPattern } from "@/components/ui/dot-pattern"
import { cn } from "@/lib/utils"
import { durationLabel, periodLabel, type WellnessProposal } from "@/lib/wellness-shared"

// Una propuesta de Bienestar, siempre con el mismo formato: quincena, título, frase y profesional;
// debajo, el video y la actividad lado a lado (en el celular, uno abajo del otro).

// Círculos de marca que "respiran", de afuera hacia adentro. Cada uno arranca un poco después.
// Van en degradé, más llenos de un lado, para que se vean livianos y no como un blanco de tiro.
const RINGS = [
  "inset-0 bg-linear-to-bl from-brand-soft/70 via-brand-soft/20 to-transparent ring-1 ring-brand-soft/60",
  "inset-[14%] bg-linear-to-tr from-background via-background/60 to-brand-soft/60 ring-1 ring-background",
  "inset-[29%] bg-linear-to-bl from-brand-green to-brand-green-strong shadow-[0_32px_64px_-24px_color-mix(in_srgb,var(--brand-green-strong)_60%,transparent)]",
]

function BreathingRings({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute aspect-square", className)}>
      {RINGS.map((ring, index) => (
        <span
          key={ring}
          className={cn("absolute rounded-full motion-safe:animate-breathe", ring)}
          style={{ animationDelay: `${(RINGS.length - index) * -0.35}s` }}
        />
      ))}
      <span className="absolute inset-[29%] hidden items-center justify-center text-center font-hand text-4xl leading-[0.95] font-semibold text-white lg:flex xl:text-[2.75rem]">
        Un momento
        <br />
        para vos
      </span>
    </div>
  )
}

// Banner de la propuesta. Abajo deja lugar para que las tarjetas se monten sobre el borde.
export function ProposalBanner({ proposal, back }: { proposal: WellnessProposal; back: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-linear-to-r from-brand-green/20 via-brand-soft/15 to-brand-soft/45" />
        <DotPattern
          width={22}
          height={22}
          cr={1.2}
          className="text-brand-pink-strong/20 [mask-image:radial-gradient(60%_80%_at_50%_40%,white,transparent)]"
        />
        <div className={cn(PAGE_WIDTH_CLASS, "relative h-full")}>
          <BreathingRings className="-top-20 -right-44 w-80 opacity-60 sm:w-[26rem] lg:top-[46%] lg:right-0 lg:w-[30rem] lg:-translate-y-1/2 lg:opacity-100 xl:right-10 xl:w-[36rem]" />
        </div>
        {/* Se funde con la página, detrás de las tarjetas */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-background" />
      </div>
      <div className={cn(PAGE_WIDTH_CLASS, "pt-28 pb-32 md:pt-32 md:pb-40")}>
        {back}
        <header className="flex min-w-0 flex-col items-start lg:max-w-[52%]">
          <BlurFade className="flex flex-wrap items-center gap-2">
            <Pill className="bg-background">{periodLabel(proposal.period)}</Pill>
            {proposal.sample && <SampleTag />}
          </BlurFade>
          <BlurFade delay={0.06}>
            <h1
              className={cn(
                HEADING_CLASS,
                "mt-6 text-[2.4rem] leading-[1.03] [overflow-wrap:anywhere] sm:text-6xl xl:text-7xl"
              )}
            >
              {proposal.title}
            </h1>
          </BlurFade>
          {proposal.summary && (
            <BlurFade delay={0.12}>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                {proposal.summary}
              </p>
            </BlurFade>
          )}
          {proposal.professional && (
            <BlurFade delay={0.18}>
              <IconHoverArea className="mt-7 flex items-center gap-3">
                <IconBadge size="sm" tone="green" className="bg-background">
                  <HoverIcon name="user" size={16} />
                </IconBadge>
                <p className="leading-tight">
                  <span className="block text-sm text-foreground/70">Te acompaña</span>
                  <span className="font-medium">{proposal.professional}</span>
                </p>
              </IconHoverArea>
            </BlurFade>
          )}
        </header>
      </div>
    </section>
  )
}

function CardHeading({
  icon,
  tone,
  title,
  detail,
}: {
  icon: IconName
  tone: "pink" | "green"
  title: string
  detail: string
}) {
  return (
    <div className="flex items-center gap-4">
      <IconBadge tone={tone}>
        <HoverIcon name={icon} size={20} />
      </IconBadge>
      <div className="min-w-0">
        <h2 className="font-heading text-2xl leading-tight font-semibold tracking-[-0.01em]">{title}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{detail}</p>
      </div>
    </div>
  )
}

function VideoCard({ proposal }: { proposal: WellnessProposal }) {
  const { videoUrl, videoSeconds, videoLabel, coverUrl, title } = proposal
  return (
    <IconHoverArea className="h-full">
      <AccountCard className="flex flex-col p-5 sm:p-7">
        <CardHeading
          icon="play"
          tone="pink"
          title="Mirá el video"
          detail={[videoSeconds && durationLabel(videoSeconds), videoLabel].filter(Boolean).join(" · ")}
        />
        <video
          controls
          playsInline
          preload="metadata"
          poster={coverUrl ?? undefined}
          aria-label={`Video: ${title}`}
          className="mt-6 aspect-video w-full rounded-lg bg-primary object-contain"
        >
          {videoUrl && <source src={videoUrl} type="video/mp4" />}
        </video>
        <p className="mt-5 text-[15px] leading-relaxed text-pretty text-muted-foreground">
          Tomate este tiempo para vos. Podés pausar y volver a verlo cuando quieras.
        </p>
      </AccountCard>
    </IconHoverArea>
  )
}

function ActivityCard({ proposal }: { proposal: WellnessProposal }) {
  const { intro, questions, pdfUrl } = proposal.activity
  return (
    <IconHoverArea className="h-full">
      <AccountCard className="flex flex-col p-5 sm:p-7">
        <CardHeading icon="square-pen" tone="green" title="Hacé la actividad" detail="Para reflexionar a tu ritmo" />
        {intro && <p className="mt-6 text-[15px] leading-relaxed text-pretty">{intro}</p>}
        {questions.length > 0 && (
          <ol className="mt-5 flex flex-col divide-y divide-border border-y border-border">
            {questions.map((question, index) => (
              <li key={question} className="flex gap-3 py-3.5 text-[15px] leading-relaxed">
                <span aria-hidden className="w-4 shrink-0 font-heading font-semibold text-brand-green-strong">
                  {index + 1}
                </span>
                <span className="min-w-0 text-pretty">{question}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-auto pt-6">
          {pdfUrl && (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={pillLinkVariants({
                size: "lg",
                className: "w-full rounded-lg",
              })}
            >
              <HoverIcon name="download" size={16} />
              Descargar en PDF
            </a>
          )}
          <p className="mt-4 text-sm leading-relaxed text-pretty text-muted-foreground">
            No hace falta entregar tus respuestas. Este espacio es para vos.
          </p>
        </div>
      </AccountCard>
    </IconHoverArea>
  )
}

export function ProposalContent({ proposal }: { proposal: WellnessProposal }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6">
      <VideoCard proposal={proposal} />
      <ActivityCard proposal={proposal} />
    </div>
  )
}
