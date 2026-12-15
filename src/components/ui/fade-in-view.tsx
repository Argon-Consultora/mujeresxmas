"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

// Parte de BlurFade para los bloques que aparecen al llegar con el scroll: espera a que el bloque
// entre en pantalla (50 px adentro) y recién ahí corre la animación de CSS.
export function FadeInView({
  children,
  className,
  style,
}: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "-50px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={cn(visible ? "fade-in" : "fade-in-pending", className)} style={style}>
      {children}
    </div>
  )
}
