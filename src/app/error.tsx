"use client"

import { unstable_isUnrecognizedActionError } from "next/navigation"
import { useEffect } from "react"

import { HoverRevealLink } from "@/components/buttons/hover-reveal-link"
import { HEADING_CLASS, Pill } from "@/components/landing/landing-ui"
import { HeroLights, ScreenSection } from "@/components/landing/screen"
import { cn } from "@/lib/utils"

// Página de error propia (algo falló al cargar una página). Mismo estilo que la 404: se puede volver
// a intentar o ir al inicio. El detalle queda en los registros del servidor (error.digest).
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="relative flex flex-1 flex-col">
      <ScreenSection
        backdrop={<HeroLights />}
        className="flex min-h-svh flex-col"
        innerClassName="my-auto pt-32 lg:pt-24"
      >
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <Pill>Algo salió mal</Pill>
          <h1 className={cn(HEADING_CLASS, "mt-7 text-[2.9rem] leading-[0.98] sm:text-7xl xl:text-[5.5rem]")}>
            No pudimos <span className="text-brand-green-strong">cargar esta página</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl">
            Puede ser un problema momentáneo. Volvé a intentar en unos segundos y, si sigue pasando, escribinos.
          </p>
          <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <button
              type="button"
              // Si la pestaña quedó de una versión anterior del sitio, solo sirve recargarla
              onClick={() => (unstable_isUnrecognizedActionError(error) ? window.location.reload() : retry())}
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-brand-strong px-6 text-base font-semibold text-white transition-opacity outline-none hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/40 sm:w-auto"
            >
              Volver a intentar
            </button>
            <HoverRevealLink href="/" className="w-full sm:w-auto">
              Ir al inicio
            </HoverRevealLink>
          </div>
        </div>
      </ScreenSection>
    </main>
  )
}
