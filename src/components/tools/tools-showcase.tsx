import { Suspense } from "react"

import { ArrowLink, HEADING_CLASS, Pill } from "@/components/landing/landing-ui"
import { BandBackdrop, PAGE_WIDTH_CLASS } from "@/components/page-band"
import { CommunityToolCard, ToolCard } from "@/components/tools/tool-card"
import { BlurFade } from "@/components/ui/blur-fade"
import { ROUTES } from "@/config/navigation"
import { TOOL_LIST, TOOLS_INTRO } from "@/content/herramientas"
import { listCommunityTools } from "@/lib/community-tools"
import { cn } from "@/lib/utils"

// Si la cantidad es impar, la última ocupa las dos columnas
const ITEM_CLASS = "min-w-0 md:last:odd:col-span-2"

// Las dos propias del sitio y, a continuación, las cargadas desde el panel (solo con sesión)
export function ToolGrid() {
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 lg:gap-6">
      {TOOL_LIST.map((tool, index) => (
        <li key={tool.id} className={ITEM_CLASS}>
          <BlurFade inView delay={index * 0.08} className="h-full">
            <ToolCard tool={tool} />
          </BlurFade>
        </li>
      ))}
      <Suspense fallback={null}>
        <CommunityTools />
      </Suspense>
    </ul>
  )
}

async function CommunityTools() {
  const tools = await listCommunityTools()
  return tools.map((tool, index) => (
    <li key={tool.slug} className={ITEM_CLASS}>
      <BlurFade inView delay={(index % 2) * 0.08} className="h-full">
        <CommunityToolCard tool={tool} />
      </BlurFade>
    </li>
  ))
}

// En la página del pilar Desarrollo, debajo de la portada. El link pide la cuenta (gratis).
export function PillarTools() {
  return (
    <section aria-labelledby="herramientas" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <BandBackdrop tone="soft" />
      </div>
      <div className={cn(PAGE_WIDTH_CLASS, "py-16 md:py-24")}>
        <BlurFade inView className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 md:mb-12">
          <div className="flex max-w-3xl flex-col items-start gap-5">
            <Pill>Gratis con tu cuenta</Pill>
            <h2 id="herramientas" className={cn(HEADING_CLASS, "text-4xl leading-[1.05] sm:text-5xl lg:text-6xl")}>
              Herramientas para tu desarrollo
            </h2>
            <p className="text-lg leading-relaxed text-pretty text-muted-foreground">{TOOLS_INTRO.description}</p>
          </div>
          <ArrowLink href={ROUTES.herramientas}>Ver las herramientas</ArrowLink>
        </BlurFade>
        <ToolGrid />
      </div>
    </section>
  )
}

// En Mi cuenta, debajo del espacio de Bienestar
export function AccountTools() {
  return (
    <section aria-labelledby="herramientas" className="pt-10 md:pt-14">
      <BlurFade inView className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-8">
        <h2 id="herramientas" className={cn(HEADING_CLASS, "text-3xl leading-tight sm:text-4xl")}>
          Herramientas para tu desarrollo
        </h2>
        <ArrowLink href={ROUTES.herramientas}>Ver las herramientas</ArrowLink>
      </BlurFade>
      <ToolGrid />
    </section>
  )
}
