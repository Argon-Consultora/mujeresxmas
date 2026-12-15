import Image from "next/image"

import { cn } from "@/lib/utils"

// Retrato cuadrado con marco blanco y sombra (portada del inicio y retratos flotantes)
export function PortraitTile({
  src,
  className,
  style,
}: {
  src: string
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      style={style}
      className={cn(
        "relative overflow-hidden rounded-xl bg-muted shadow-[0_24px_48px_-24px_rgb(26_26_26/0.45)] ring-4 ring-white",
        className
      )}
    >
      <Image src={src} alt="" fill sizes="10rem" className="object-cover" />
    </div>
  )
}
