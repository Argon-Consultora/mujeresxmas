import type { Metadata } from "next"

import { PillarPage } from "@/components/pillars/pillar-page"
import { PILLARS } from "@/content/pilares"
import { ROUTES } from "@/config/navigation"

const pillar = PILLARS.conexion

export const metadata: Metadata = {
  title: "Conexión: networking y red de mujeres emprendedoras",
  description: pillar.hero.description,
  alternates: { canonical: ROUTES.conexion },
}

export default function Page() {
  return <PillarPage pillar={pillar} />
}
