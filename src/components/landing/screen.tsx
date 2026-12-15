import { RegisterCta } from "@/components/cta/register-cta"
import { DarkSection, HEADING_CLASS, Pill } from "@/components/landing/landing-ui"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { BrandHighlight } from "@/components/page-hero"
import { BlurFade } from "@/components/ui/blur-fade"
import { cn } from "@/lib/utils"

// Piezas de pantalla completa para las páginas internas, con el estilo del inicio.

// Luces de marca difusas detrás del título de las portadas
// Son degradados radiales y no círculos con desenfoque: se ven igual y el navegador no tiene que
// calcular un desenfoque de 120 px al cargar (eso trababa la página en el celular).
export function HeroLights() {
  return (
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[46rem]">
      <div className="absolute -top-[25rem] left-[calc(8%-15rem)] size-[66rem] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--brand-green)_25%,transparent)_10%,color-mix(in_srgb,var(--brand-green)_12%,transparent)_55%,transparent)]" />
      <div className="absolute -top-[21rem] right-[calc(6%-15rem)] size-[62rem] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--brand-soft)_45%,transparent)_10%,color-mix(in_srgb,var(--brand-soft)_22%,transparent)_52%,transparent)]" />
      <div className="absolute -top-[2.5rem] left-1/2 size-[43rem] -translate-x-1/2 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--brand)_6%,transparent),transparent)]" />
    </div>
  )
}

// Sección a pantalla completa en escritorio: ocupa el alto de la ventana y centra su contenido.
// El relleno de arriba deja lugar al menú fijo. En el celular, las secciones siguen una abajo de otra.
// Con `fit`, la sección mide lo que su contenido (para las que tienen poco y quedarían vacías).
export function ScreenSection({
  id,
  backdrop,
  fit = false,
  className,
  innerClassName,
  children,
}: {
  id?: string
  backdrop?: React.ReactNode
  fit?: boolean
  className?: string
  innerClassName?: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className={cn(
        "relative isolate scroll-mt-0 overflow-hidden",
        !fit && "lg:flex lg:min-h-svh lg:flex-col",
        className
      )}
    >
      {backdrop}
      <div
        className={cn(
          PAGE_WIDTH_CLASS,
          "relative py-20 md:py-24",
          fit ? "py-24 md:py-32 lg:py-40" : "lg:my-auto lg:pt-24 lg:pb-12",
          innerClassName
        )}
      >
        {children}
      </div>
    </section>
  )
}

// Cierre negro con textura, centrado y sin ocupar toda la pantalla: frase manuscrita, título con subrayado y los dos botones
export function ScreenClosing({
  hand,
  title,
  highlight,
  description,
  children,
}: {
  hand?: string
  title: string
  highlight: string
  description?: string
  children?: React.ReactNode
}) {
  return (
    <DarkSection screen={false} className="text-center">
      <BlurFade inView className="mx-auto flex max-w-3xl flex-col items-center gap-6">
        {hand && <p className="font-hand text-3xl leading-none font-semibold text-brand-soft sm:text-4xl">{hand}</p>}
        <h2 className={cn(HEADING_CLASS, "text-4xl leading-[1.02] sm:text-6xl lg:text-7xl")}>
          {title} <BrandHighlight>{highlight}</BrandHighlight>
        </h2>
        {description && (
          <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">{description}</p>
        )}
        <div className="mt-2 w-full sm:w-auto">{children}</div>
      </BlurFade>
    </DarkSection>
  )
}

// Portada clara y corta para páginas de trabajo (Mi cuenta, perfil): rótulo, título y bajada,
// con las luces de marca detrás. No ocupa toda la pantalla porque el contenido va enseguida.
// Abajo se funde con el fondo, y deja lugar para que el contenido se monte encima con
// PAGE_INTRO_OVERLAP_CLASS (así las tarjetas no quedan pegadas al corte de la portada).
export const PAGE_INTRO_OVERLAP_CLASS = "relative z-10 -mt-12 md:-mt-16"

export function PageIntro({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: string
  className?: string
}) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroLights />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-b from-transparent to-background"
      />
      <div className={cn(PAGE_WIDTH_CLASS, "flex flex-col items-start pt-32 pb-24 md:pt-40 md:pb-32", className)}>
        {eyebrow && <BlurFade>{typeof eyebrow === "string" ? <Pill>{eyebrow}</Pill> : eyebrow}</BlurFade>}
        <BlurFade delay={0.06}>
          <h1 className={cn(HEADING_CLASS, "mt-6 text-[2.75rem] leading-[1] sm:text-6xl lg:text-7xl")}>{title}</h1>
        </BlurFade>
        {description && (
          <BlurFade delay={0.12}>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl">
              {description}
            </p>
          </BlurFade>
        )}
      </div>
    </section>
  )
}

// Llamado a la acción de siempre: un solo botón "Sumate a MX+" a Membresía
export function JoinActions({ className }: { className?: string }) {
  return (
    <div className={cn("flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row", className)}>
      <RegisterCta className="w-full sm:w-auto" />
    </div>
  )
}
