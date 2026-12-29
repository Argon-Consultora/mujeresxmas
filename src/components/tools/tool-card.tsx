import Link from "next/link"

import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { HEADING_CLASS } from "@/components/landing/landing-ui"
import { DotPattern } from "@/components/ui/dot-pattern"
import { ROUTES } from "@/config/navigation"
import type { Tool, ToolId } from "@/content/herramientas"
import type { CommunityTool } from "@/lib/community-tools-shared"
import { cn } from "@/lib/utils"

const DEFAULT_ACTION = "Abrir herramienta"

// Tarjeta de una herramienta: el color de la marca a toda la tarjeta y, abajo, una muestra de lo que
// se arma con ella, que asoma cortada por el borde y sube al pasar el mouse.

const SHEET_CLASS =
  "absolute inset-x-[8%] top-0 block min-h-[22rem] rounded-t-xl bg-background p-5 shadow-[0_-8px_48px_-16px_rgb(26_26_26/0.35)] transition-transform duration-700 ease-premium group-hover:-translate-y-3 sm:inset-x-[12%] sm:p-7"
const CHIP_CLASS =
  "absolute z-10 rounded-lg px-4 py-2.5 text-sm font-semibold shadow-[0_16px_32px_-12px_rgb(26_26_26/0.5)] motion-safe:animate-float sm:text-base"

function Row({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex justify-between gap-3 border-b border-border py-2.5 text-[15px]">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </span>
  )
}

function QuotePreview() {
  return (
    <>
      <span className={cn(SHEET_CLASS, "-rotate-2 group-hover:-rotate-1")}>
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-heading text-xl font-semibold sm:text-2xl">Tu marca</span>
          <span className="text-sm text-muted-foreground">Presupuesto</span>
        </span>
        <span className="mt-3 flex flex-col">
          <Row label="Diseño de logo" value="$ 45.000" />
          <Row label="Tarjetas × 2" value="$ 24.000" />
        </span>
        <span className="mt-4 flex items-center justify-between rounded-lg bg-brand-green/18 px-4 py-3 font-heading text-xl font-semibold">
          <span>Total</span>
          <span>$ 69.000</span>
        </span>
      </span>
      <span className={cn(CHIP_CLASS, "-top-6 right-[4%] bg-primary text-primary-foreground")}>Listo para mandar</span>
    </>
  )
}

function SalePreview() {
  return (
    <>
      <span className={cn(SHEET_CLASS, "rotate-2 group-hover:rotate-1")}>
        <span className="block text-muted-foreground">Te queda por venta</span>
        <span className="mt-1 block font-heading text-5xl font-semibold tracking-[-0.02em] sm:text-6xl">$ 2.200</span>
        <span className="mt-5 flex h-4 gap-1">
          <span className="w-[62%] rounded-sm bg-brand-soft" />
          <span className="w-[12%] rounded-sm bg-brand" />
          <span className="flex-1 rounded-sm bg-brand-green" />
        </span>
        <span className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          {[
            ["bg-brand-soft", "Costo"],
            ["bg-brand", "Otros costos"],
            ["bg-brand-green", "Te queda"],
          ].map(([color, label]) => (
            <span key={label} className="flex items-center gap-2">
              <span className={cn("size-2.5 rounded-full", color)} />
              {label}
            </span>
          ))}
        </span>
      </span>
      <span className={cn(CHIP_CLASS, "-top-6 left-[5%] bg-primary text-primary-foreground")}>¿Y con 10% off?</span>
    </>
  )
}

const PREVIEWS: Record<ToolId, () => React.ReactNode> = { presupuesto: QuotePreview, ganancia: SalePreview }

const SURFACES: Record<Tool["tone"], string> = {
  green: "from-brand-green/45 via-brand-green/30 to-brand-green/60",
  pink: "from-brand-soft/60 via-brand-soft/50 to-brand-soft",
  brand: "from-brand/15 via-brand/10 to-brand/30",
}

type CardProps = {
  href: string
  tone: Tool["tone"]
  accent?: string | null
  name: string
  description?: string | null
  action: string
  // Lo que asoma abajo
  children: React.ReactNode
}

function Card({ href, tone, accent, name, description, action, children }: CardProps) {
  const external = href.startsWith("http")
  return (
    <IconHoverArea className="h-full">
      <Link
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={cn(
          "group relative isolate flex h-full flex-col overflow-hidden rounded-xl bg-linear-to-b shadow-[0_24px_56px_-32px_rgb(26_26_26/0.45)] outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
          SURFACES[tone]
        )}
      >
        <DotPattern
          width={22}
          height={22}
          cr={1.2}
          className="-z-10 text-foreground/10 [mask-image:linear-gradient(to_bottom,white,transparent_70%)]"
        />
        <span className="flex flex-1 flex-col items-start p-6 pb-0 sm:p-9 sm:pb-0">
          {accent && (
            <span className="mb-3 font-hand text-2xl leading-none font-semibold text-foreground/85 sm:text-3xl">
              {accent}
            </span>
          )}
          <span
            className={cn(
              HEADING_CLASS,
              "max-w-full text-3xl leading-[1.05] text-balance [overflow-wrap:anywhere] sm:text-4xl xl:text-5xl"
            )}
          >
            {name}
          </span>
          {description && (
            <span className="mt-4 max-w-md leading-relaxed text-pretty text-foreground/80 sm:text-lg">
              {description}
            </span>
          )}
          <span className="mt-6 inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-brand-strong px-5 font-semibold text-white transition-opacity group-hover:opacity-90">
            {action}
            {external && <span className="sr-only">(se abre en otra pestaña)</span>}
            <HoverIcon name="arrow-right" size={18} />
          </span>
        </span>
        <span aria-hidden className="relative mt-14 block h-52 shrink-0 sm:h-60">
          {children}
        </span>
      </Link>
    </IconHoverArea>
  )
}

export function ToolCard({ tool }: { tool: Tool }) {
  const Preview = PREVIEWS[tool.id]
  return (
    <Card {...tool}>
      <Preview />
    </Card>
  )
}

// Las cargadas desde el panel: asoma su imagen o, si no tiene, una hoja en blanco con su nombre
export function CommunityToolCard({ tool }: { tool: CommunityTool }) {
  const { title, accent, description, actionLabel, tone, kind, url, coverUrl, slug } = tool
  const tilt = tone === "green" ? "-rotate-2 group-hover:-rotate-1" : "rotate-2 group-hover:rotate-1"
  return (
    <Card
      href={kind === "link" && url ? url : `${ROUTES.herramientas}/${slug}`}
      tone={tone}
      accent={accent}
      name={title}
      description={description}
      action={actionLabel || DEFAULT_ACTION}
    >
      {coverUrl ? (
        <span className={cn(SHEET_CLASS, "overflow-hidden", tilt)}>
          {/* Link firmado: no pasa por el optimizador de imágenes */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={coverUrl} alt="" className="absolute inset-0 size-full object-cover object-top" />
        </span>
      ) : (
        <span className={cn(SHEET_CLASS, tilt)}>
          <span className="block truncate font-heading text-xl font-semibold sm:text-2xl">{title}</span>
          <span className="mt-6 flex flex-col gap-3.5">
            {["w-full", "w-4/5", "w-3/5"].map((width) => (
              <span key={width} className={cn("h-3.5 rounded-sm bg-foreground/[0.07]", width)} />
            ))}
          </span>
        </span>
      )}
    </Card>
  )
}
