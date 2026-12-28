import Link from "next/link"

import { IconBadge } from "@/components/icon-badge"
import { HoverIcon, IconHoverArea, type IconName } from "@/components/icons/hover-icon"
import { HEADING_CLASS } from "@/components/landing/landing-ui"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { BlurFade } from "@/components/ui/blur-fade"
import { DotPattern } from "@/components/ui/dot-pattern"
import { BreathingRings } from "@/components/wellness/breathing-rings"
import { ROUTES } from "@/config/navigation"
import { TOOLS_INTRO, type Tool } from "@/content/herramientas"
import { cn } from "@/lib/utils"

const GRADIENTS: Record<Tool["tone"], string> = {
  green: "from-brand-green/45 via-brand-green/20 to-brand-soft/50",
  pink: "from-brand-soft/80 via-brand-soft/40 to-brand-green/35",
  brand: "from-brand/20 via-brand-soft/30 to-brand-green/25",
}

// Fondo de color de la parte de arriba, que se funde con el blanco de la página
export function ToolBackdrop({ tone, className }: { tone: Tool["tone"]; className?: string }) {
  return (
    <div aria-hidden className={cn("absolute inset-x-0 top-0 -z-10 h-[44rem] overflow-hidden", className)}>
      <div className={cn("absolute inset-0 bg-linear-to-br", GRADIENTS[tone])} />
      <DotPattern
        width={22}
        height={22}
        cr={1.2}
        className="text-foreground/12 [mask-image:radial-gradient(70%_70%_at_40%_20%,white,transparent)]"
      />
      <BreathingRings className="-top-32 -right-40 w-[26rem] opacity-60 md:-top-56 md:-right-28 md:w-[42rem]" />
      <div className="absolute inset-x-0 bottom-0 h-96 bg-linear-to-b from-transparent to-background" />
    </div>
  )
}

// Página de una herramienta. En escritorio el resultado va a la derecha desde arriba de todo, y queda
// a la vista mientras se completa el formulario; en el celular va después.
export function ToolPage({ tool, note, children }: { tool: Tool; note?: string; children: React.ReactNode }) {
  return (
    <main className="relative isolate flex flex-1 flex-col overflow-x-clip">
      <ToolBackdrop tone={tool.tone} />
      <div className={cn(PAGE_WIDTH_CLASS, "pt-24 pb-24 md:pt-28 md:pb-32")}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-10">
          <header className="flex flex-col items-start pb-2">
            <IconHoverArea className="mb-8 w-fit lg:mb-12">
              <Link
                href={ROUTES.herramientas}
                className="flex items-center gap-2 rounded-md text-sm font-medium opacity-80 transition-opacity duration-300 outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <HoverIcon name="arrow-left" size={16} />
                Todas las herramientas
              </Link>
            </IconHoverArea>
            <BlurFade>
              <p className="font-hand text-3xl leading-none font-semibold text-brand-green-strong sm:text-4xl">
                {tool.accent}
              </p>
            </BlurFade>
            <BlurFade delay={0.06}>
              <h1 className={cn(HEADING_CLASS, "mt-3 text-[2.6rem] leading-[1.02] sm:text-6xl")}>{tool.title}</h1>
            </BlurFade>
            <BlurFade delay={0.12}>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-foreground/80">
                {tool.description} {note}
              </p>
            </BlurFade>
          </header>
          {children}
        </div>
        <p className="mt-8 text-sm text-muted-foreground">{TOOLS_INTRO.privacy}</p>
      </div>
    </main>
  )
}

// Columna del formulario: sus grupos de campos, uno abajo del otro
export function FormPanel({ children }: { children: React.ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-5 lg:col-start-1">{children}</div>
}

export function FormSection({
  icon,
  tone,
  title,
  children,
}: {
  icon: IconName
  tone: Tool["tone"]
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-xl bg-background p-5 shadow-[0_24px_56px_-32px_rgb(26_26_26/0.35)] ring-1 ring-foreground/[0.06] sm:p-7">
      <IconHoverArea className="flex items-center gap-3.5">
        <IconBadge tone={tone}>
          <HoverIcon name={icon} size={22} />
        </IconBadge>
        <h2 className="font-heading text-xl font-semibold sm:text-2xl">{title}</h2>
      </IconHoverArea>
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function FieldHint({ children }: { children: React.ReactNode }) {
  return <span className="block text-sm text-muted-foreground">{children}</span>
}

export function ResultColumn({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section
      aria-label={label}
      className="min-w-0 self-start lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1"
    >
      <BlurFade delay={0.12}>{children}</BlurFade>
    </section>
  )
}
