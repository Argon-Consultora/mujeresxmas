// Datos generales de la marca que se muestran en varias partes del sitio.

// Pilares de la comunidad (eyebrow de la home y franja del footer)
export const PILLARS = ["Capacitar", "Relacionar", "Incluir"] as const

// Redes de la marca (las mismas del sitio anterior): aparecen en el footer y en los datos para
// buscadores (sameAs)
export const SOCIAL_LINKS: { label: string; href: string }[] = [
  { label: "Instagram", href: "https://www.instagram.com/mujeresxmas" },
  { label: "Facebook", href: "https://www.facebook.com/mujeresxmas" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/mujeresxmas" },
  { label: "X (Twitter)", href: "https://twitter.com/mujeresxmas" },
]
