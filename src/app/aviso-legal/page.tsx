import { legalMetadata, LegalPageView } from "@/components/legal/legal-page"
import { LEGAL_PAGES } from "@/content/legales"

const page = LEGAL_PAGES["aviso-legal"]

export const metadata = legalMetadata(page)

export default function Page() {
  return <LegalPageView page={page} />
}
