import { FadeInView } from "@/components/ui/fade-in-view"
import { cn } from "@/lib/utils"

// Aparición suave (sube 6 px y se vuelve visible) hecha con CSS, sin JavaScript: el contenido llega
// dibujado con el HTML y la página se vuelve interactiva antes, sobre todo en el celular.
// Con `inView`, la animación arranca cuando el bloque entra en pantalla (una sola vez).
// Conserva el nombre de Magic UI para no tocar las páginas que lo usan.
export function BlurFade({
  children,
  className,
  delay = 0,
  duration = 0.4,
  inView = false,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  duration?: number
  inView?: boolean
}) {
  const style = {
    "--fade-delay": `${0.04 + delay}s`,
    "--fade-duration": `${duration}s`,
  } as React.CSSProperties

  if (inView) {
    return (
      <FadeInView className={className} style={style}>
        {children}
      </FadeInView>
    )
  }
  return (
    <div className={cn("fade-in", className)} style={style}>
      {children}
    </div>
  )
}
