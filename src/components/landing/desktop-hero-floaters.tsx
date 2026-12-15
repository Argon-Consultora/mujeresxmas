"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

// Los retratos flotantes solo se ven en pantallas grandes: en el celular no se descargan ni se
// activan, así la portada carga más rápido.
const HeroFloaters = dynamic(() => import("@/components/landing/hero-floaters").then((mod) => mod.HeroFloaters), {
  ssr: false,
})

const DESKTOP_QUERY = "(min-width: 1024px)"

export function DesktopHeroFloaters() {
  const [desktop, setDesktop] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY)
    const update = () => setDesktop(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  return desktop ? <HeroFloaters /> : null
}
