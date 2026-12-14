import type { Metadata } from "next"
import { Suspense } from "react"

import { FloatingRegisterCta } from "@/components/cta/register-cta"
import {
  LandingClosing,
  LandingHero,
  LandingMoments,
  LandingPillars,
  LandingPlans,
  LandingRibbons,
  LandingStatement,
  LandingSteps,
  LandingStory,
  LandingValue,
} from "@/components/landing/landing-sections"
import { LandingShowcase, LandingShowcaseSkeleton } from "@/components/landing/landing-showcase"
import { SITE_URL } from "@/config/site-url"
import { SOCIAL_LINKS } from "@/config/site"
import { HOME_CLOSING_CTA_ID, HOME_SEO } from "@/content/home"

const HERO_CTA_ID = "cta-registro"

export const metadata: Metadata = {
  title: { absolute: HOME_SEO.title },
  description: HOME_SEO.description,
  alternates: { canonical: "/" },
  openGraph: { title: HOME_SEO.title, description: HOME_SEO.description, url: "/" },
}

// Datos para buscadores: la organización (con sus redes) y el sitio
const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organizacion`,
      name: "Mujeres x Más",
      alternateName: ["Mujeres por Más", "MX+"],
      url: SITE_URL,
      logo: `${SITE_URL}/brand/mujeresxmas-logo-email.png`,
      description: HOME_SEO.description,
      sameAs: SOCIAL_LINKS.map((link) => link.href),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#sitio`,
      name: "Mujeres x Más",
      url: SITE_URL,
      inLanguage: "es-AR",
      publisher: { "@id": `${SITE_URL}/#organizacion` },
    },
  ],
}).replace(/</g, "\\u003c")

// Inicio estilo startup: portada centrada, mosaico de fotos y cifras, cintas y grillas bento con color.
// Arriba se entiende qué somos y por qué sumarse; los momentos van al final, antes del cierre.
// Los textos viven en src/content/home.ts y src/content/pilares.ts.
export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <LandingHero ctaId={HERO_CTA_ID} />
      <LandingRibbons />
      <LandingValue />
      <LandingPillars />
      <LandingSteps />
      <LandingPlans />

      <Suspense fallback={<LandingShowcaseSkeleton />}>
        <LandingShowcase />
      </Suspense>

      <LandingStatement />
      <LandingStory />
      <LandingMoments />
      <LandingClosing />

      <FloatingRegisterCta watchId={HERO_CTA_ID} hideWhileVisibleId={HOME_CLOSING_CTA_ID} />
    </main>
  )
}
