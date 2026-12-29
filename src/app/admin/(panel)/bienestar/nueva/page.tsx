import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"

import { AdminBlock, AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { ProposalEditor } from "@/components/admin/content/proposal-editor"
import { currentPeriod } from "@/lib/wellness-shared"

export const metadata: Metadata = {
  title: "Nueva propuesta · Administración",
  robots: { index: false },
}

export default function NewProposalPage() {
  return (
    <AdminBlock>
      <Suspense fallback={<AdminSectionSkeleton />}>
        <NewProposal />
      </Suspense>
    </AdminBlock>
  )
}

async function NewProposal() {
  // La quincena depende de la fecha de hoy
  await connection()
  return <ProposalEditor proposal={null} period={currentPeriod()} />
}
