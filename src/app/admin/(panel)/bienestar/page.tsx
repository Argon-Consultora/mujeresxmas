import type { Metadata } from "next"
import { Suspense } from "react"

import { AdminEmpty, AdminList, AdminLoadError, AdminSection, AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { ContentBadge, ContentRow } from "@/components/admin/content/content-list"
import { ShimmerLink } from "@/components/buttons/shimmer-link"
import { ROUTES } from "@/config/navigation"
import { listProposalsForAdmin } from "@/lib/wellness"
import { periodLabel } from "@/lib/wellness-shared"

export const metadata: Metadata = {
  title: "Bienestar · Administración",
  robots: { index: false },
}

// Sección Bienestar: las propuestas quincenales, de la más nueva a la más vieja.
export default function AdminWellnessPage() {
  return (
    <AdminSection
      title="Bienestar"
      description="Cada quincena, un video y su actividad. Las ven todas las socias con cuenta, desde el plan gratis."
      action={
        <ShimmerLink href={ROUTES.adminBienestarNueva} size="md">
          Nueva propuesta
        </ShimmerLink>
      }
    >
      <Suspense fallback={<AdminSectionSkeleton />}>
        <Proposals />
      </Suspense>
    </AdminSection>
  )
}

async function Proposals() {
  const proposals = await listProposalsForAdmin()
  if (!proposals) return <AdminLoadError />
  if (!proposals.length) {
    return (
      <AdminEmpty
        icon="play"
        tone="pink"
        title="Todavía no hay propuestas"
        text="Cargá la primera con el botón Nueva propuesta. Podés guardarla como borrador hasta que esté lista."
      />
    )
  }
  return (
    <AdminList>
      {proposals.map((proposal) => (
        <ContentRow
          key={proposal.id}
          href={`${ROUTES.adminBienestar}/${proposal.id}`}
          title={proposal.title}
          detail={[periodLabel(proposal.period), proposal.professional].filter(Boolean).join(" · ")}
          icon="play"
          coverUrl={proposal.coverUrl}
          badge={<ContentBadge status={proposal.status} publishedAt={proposal.publishedAt} />}
        />
      ))}
    </AdminList>
  )
}
