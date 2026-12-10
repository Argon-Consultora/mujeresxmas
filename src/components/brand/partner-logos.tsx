import Image from "next/image"

import { cn } from "@/lib/utils"

// Marcas aliadas que se muestran junto a Kiero: Kiero (la tienda online) y Paq.ar de Correo Argentino
// (los envíos). Los archivos van en public/brand.
export const PARTNER_LOGOS = {
  // Falta el isologo de Kiero: cuando llegue, guardarlo en public/brand y poner la ruta acá
  // (p. ej. "/brand/kiero-isologo.svg"). Mientras tanto se escribe el nombre.
  kiero: null as string | null,
  correoArgentino: "/brand/correo-argentino.png",
}

export const PAQAR_LABEL = "Envíos con Paq.ar"

// Kiero: el isologo si está cargado; si no, el nombre con la tipografía de títulos
export function KieroMark({ className }: { className?: string }) {
  if (PARTNER_LOGOS.kiero) {
    return (
      <Image
        src={PARTNER_LOGOS.kiero}
        alt="Kiero"
        width={120}
        height={40}
        className={cn("h-8 w-auto object-contain", className)}
      />
    )
  }
  return (
    <span className={cn("font-heading text-2xl leading-none font-bold tracking-[-0.03em]", className)}>Kiero</span>
  )
}

// Logo de Correo Argentino (Paq.ar). Sobre fondo oscuro va en una plaquita blanca para que se lea.
export function CorreoArgentinoMark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  const logo = (
    <Image
      src={PARTNER_LOGOS.correoArgentino}
      alt="Paq.ar de Correo Argentino"
      width={1280}
      height={340}
      className={cn("h-7 w-auto object-contain", className)}
    />
  )
  if (!onDark) return logo
  return <span className="inline-flex rounded-md bg-white px-2 py-1">{logo}</span>
}

// Kiero + Paq.ar en una línea, con el rótulo de los envíos
export function KieroPartners({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", className)}>
      <KieroMark />
      <span aria-hidden className={cn("text-lg", onDark ? "text-white/40" : "text-muted-foreground")}>
        +
      </span>
      <span className="flex items-center gap-2.5">
        <CorreoArgentinoMark onDark={onDark} />
        <span className={cn("text-xs font-medium", onDark ? "text-white/60" : "text-muted-foreground")}>
          {PAQAR_LABEL}
        </span>
      </span>
    </div>
  )
}
