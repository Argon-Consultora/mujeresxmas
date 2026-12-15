import { Inter } from "next/font/google"

// Tipografía de la app Kiero. Solo se usa en las maquetas de la app, que respetan el diseño
// de la app y no la identidad del sitio. No se precarga: las maquetas están lejos del principio
// de la página y así no compite con las tipografías del sitio.
export const kieroAppFont = Inter({ subsets: ["latin"], display: "swap", preload: false })
