import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { z } from "zod"

import { AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { PreviewBar } from "@/components/admin/content/preview-bar"
import { CommunityToolView } from "@/components/tools/community-tool-view"
import { ROUTES } from "@/config/navigation"
import { getToolPreview } from "@/lib/community-tools"

export const metadata: Metadata = {
  title: "Vista previa · Administración",
  robots: { index: false },
}

type Props = PageProps<"/admin/herramientas/[id]/vista-previa">

// La herramienta como la va a ver una socia, aunque todavía sea un borrador.
export default function ToolPreviewPage({ params }: Props) {
  return (
    <div className="relative isolate overflow-x-clip">
      <Suspense fallback={<AdminSectionSkeleton />}>
        <Preview params={params} />
      </Suspense>
    </div>
  )
}

async function Preview({ params }: { params: Props["params"] }) {
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const tool = await getToolPreview(id)
  if (!tool) notFound()
  return (
    <>
      <PreviewBar editHref={`${ROUTES.adminHerramientas}/${id}`} />
      <CommunityToolView tool={tool} />
    </>
  )
}
