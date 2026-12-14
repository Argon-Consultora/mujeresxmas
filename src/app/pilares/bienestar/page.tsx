import type { Metadata } from "next"

import { PillarPage } from "@/components/pillars/pillar-page"
import { PILLARS } from "@/content/pilares"
import { ROUTES } from "@/config/navigation"

const pillar = PILLARS.bienestar

export const metadata: Metadata = {
  title: "Bienestar: cuidarte también es crecer",
  description: pillar.hero.description,
  alternates: { canonical: ROUTES.bienestar },
}

export default function Page() {
  return <PillarPage pillar={pillar} />
}
