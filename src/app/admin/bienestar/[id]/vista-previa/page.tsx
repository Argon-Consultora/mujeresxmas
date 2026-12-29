import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { z } from "zod"

import { AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { PreviewBar } from "@/components/admin/content/preview-bar"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { ProposalBanner, ProposalContent } from "@/components/wellness/proposal-view"
import { ROUTES } from "@/config/navigation"
import { cn } from "@/lib/utils"
import { getProposalPreview } from "@/lib/wellness"

export const metadata: Metadata = {
  title: "Vista previa · Administración",
  robots: { index: false },
}

type Props = PageProps<"/admin/bienestar/[id]/vista-previa">

// La propuesta como la va a ver una socia, aunque todavía sea un borrador.
export default function ProposalPreviewPage({ params }: Props) {
  return (
    <Suspense fallback={<AdminSectionSkeleton />}>
      <Preview params={params} />
    </Suspense>
  )
}

async function Preview({ params }: { params: Props["params"] }) {
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const proposal = await getProposalPreview(id)
  if (!proposal) notFound()
  return (
    <>
      <PreviewBar editHref={`${ROUTES.adminBienestar}/${id}`} />
      <ProposalBanner proposal={proposal} back={null} />
      <div className={cn(PAGE_WIDTH_CLASS, "relative z-10 -mt-20 pb-24 md:-mt-24")}>
        <ProposalContent proposal={proposal} />
      </div>
    </>
  )
}
