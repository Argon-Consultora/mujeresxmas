import { legalMetadata, LegalPageView } from "@/components/legal/legal-page"
import { LEGAL_PAGES } from "@/content/legales"

const page = LEGAL_PAGES["proteccion-de-datos-personales"]

export const metadata = legalMetadata(page)

export default function Page() {
  return <LegalPageView page={page} />
}
