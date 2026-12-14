import type { Metadata } from "next"

import { CompaniesPage } from "@/components/companies/companies-page"
import { COMPANIES_PAGE } from "@/content/empresas"
import { ROUTES } from "@/config/navigation"

export const metadata: Metadata = {
  title: "Empresas: membresías patrocinadas con impacto",
  description: COMPANIES_PAGE.metaDescription,
  alternates: { canonical: ROUTES.empresas },
}

// Empresas: membresías patrocinadas y formulario para pedir una propuesta
export default function Page() {
  return <CompaniesPage />
}
