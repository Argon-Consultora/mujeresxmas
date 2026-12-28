import type { Metadata } from "next"

import { PillarPage } from "@/components/pillars/pillar-page"
import { PillarTools } from "@/components/tools/tools-showcase"
import { PILLARS } from "@/content/pilares"
import { ROUTES } from "@/config/navigation"

const pillar = PILLARS.desarrollo

export const metadata: Metadata = {
  title: "Desarrollo: formación y herramientas para emprendedoras",
  description: pillar.hero.description,
  alternates: { canonical: ROUTES.desarrollo },
}

export default function Page() {
  return <PillarPage pillar={pillar} feature={<PillarTools />} />
}
