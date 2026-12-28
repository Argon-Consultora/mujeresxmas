import type { Metadata } from "next"

import { HEADING_CLASS } from "@/components/landing/landing-ui"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { ToolGrid } from "@/components/tools/tools-showcase"
import { ToolBackdrop } from "@/components/tools/tool-ui"
import { BlurFade } from "@/components/ui/blur-fade"
import { TOOLS_INTRO } from "@/content/herramientas"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Herramientas para tu desarrollo",
  robots: { index: false },
}

export default function ToolsPage() {
  return (
    <main className="relative isolate flex flex-1 flex-col overflow-x-clip">
      <ToolBackdrop tone="green" className="h-[52rem]" />
      <div className={cn(PAGE_WIDTH_CLASS, "pt-32 pb-24 md:pt-40 md:pb-32")}>
        <header className="mb-12 md:mb-16">
          <BlurFade>
            <p className="font-hand text-3xl leading-none font-semibold text-brand-green-strong sm:text-4xl">
              {TOOLS_INTRO.accent}
            </p>
          </BlurFade>
          <BlurFade delay={0.06}>
            <h1 className={cn(HEADING_CLASS, "mt-4 text-[2.75rem] leading-[1] sm:text-6xl lg:text-7xl")}>
              {TOOLS_INTRO.title}
              <br />
              <span className="text-brand-green-strong">{TOOLS_INTRO.highlight}</span>
            </h1>
          </BlurFade>
          <BlurFade delay={0.12}>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-foreground/80 sm:text-xl">
              {TOOLS_INTRO.description}
            </p>
          </BlurFade>
        </header>
        <ToolGrid />
        <p className="mt-8 text-sm text-muted-foreground">{TOOLS_INTRO.privacy}</p>
      </div>
    </main>
  )
}
