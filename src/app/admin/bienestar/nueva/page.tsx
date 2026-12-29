import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"

import { AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { ProposalEditor } from "@/components/admin/content/proposal-editor"
import { Band } from "@/components/page-band"
import { currentPeriod } from "@/lib/wellness-shared"

export const metadata: Metadata = {
  title: "Nueva propuesta · Administración",
  robots: { index: false },
}

export default function NewProposalPage() {
  return (
    <Band className="py-3 pb-16 md:py-3 md:pb-20">
      <Suspense fallback={<AdminSectionSkeleton />}>
        <NewProposal />
      </Suspense>
    </Band>
  )
}

async function NewProposal() {
  // La quincena depende de la fecha de hoy
  await connection()
  return <ProposalEditor proposal={null} period={currentPeriod()} />
}
