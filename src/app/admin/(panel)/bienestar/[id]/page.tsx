import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { z } from "zod"

import { AdminBlock, AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { ProposalEditor } from "@/components/admin/content/proposal-editor"
import { getProposalForAdmin } from "@/lib/wellness"
import { currentPeriod } from "@/lib/wellness-shared"

export const metadata: Metadata = {
  title: "Editar propuesta · Administración",
  robots: { index: false },
}

type Props = PageProps<"/admin/bienestar/[id]">

export default function EditProposalPage({ params }: Props) {
  return (
    <AdminBlock>
      <Suspense fallback={<AdminSectionSkeleton />}>
        <EditProposal params={params} />
      </Suspense>
    </AdminBlock>
  )
}

async function EditProposal({ params }: { params: Props["params"] }) {
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const proposal = await getProposalForAdmin(id)
  if (!proposal) notFound()
  return <ProposalEditor key={proposal.id} proposal={proposal} period={currentPeriod()} />
}
