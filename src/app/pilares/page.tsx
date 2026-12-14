import type { Metadata } from "next"

import { PillarsOverview } from "@/components/pillars/pillars-overview"
import { PILLARS_PAGE } from "@/content/pilares"
import { ROUTES } from "@/config/navigation"

export const metadata: Metadata = {
  title: "Pilares: desarrollo, bienestar y conexión",
  description: PILLARS_PAGE.description,
  alternates: { canonical: ROUTES.pilares },
}

export default function Page() {
  return <PillarsOverview />
}
