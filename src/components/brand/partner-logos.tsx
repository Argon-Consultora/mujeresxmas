import Image from "next/image"

import { cn } from "@/lib/utils"

// Marcas aliadas que se muestran junto a Kiero: Kiero (la tienda online) y Paq.ar de Correo Argentino
// (los envíos). Los archivos van en public/brand.
export const PARTNER_LOGOS = {
  // Kiero: positivo para fondos claros, negativo para oscuros y el ícono de la app
  kiero: "/brand/kiero/kiero-a-positive.svg",
  kieroOnDark: "/brand/kiero/kiero-a-negative.svg",
  kieroIcon: "/brand/kiero/kiero-icon-coral.svg",
  correoArgentino: "/brand/correo-argentino.png",
}

export const PAQAR_LABEL = "Envíos con Paq.ar"

// Isologo de Kiero (proporción 2593 × 822). Sobre fondo oscuro va la versión en negativo.
export function KieroMark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <Image
      src={onDark ? PARTNER_LOGOS.kieroOnDark : PARTNER_LOGOS.kiero}
      alt="Kiero"
      width={2593}
      height={822}
      className={cn("h-7 w-auto", className)}
    />
  )
}

// Ícono de la app de Kiero (cuadrado, coral)
export function KieroIcon({ className }: { className?: string }) {
  return <Image src={PARTNER_LOGOS.kieroIcon} alt="" width={1000} height={1000} className={cn("size-9", className)} />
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
      <KieroMark onDark={onDark} />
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
