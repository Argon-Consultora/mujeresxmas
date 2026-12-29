import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { z } from "zod"

import { AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { ToolEditor } from "@/components/admin/content/tool-editor"
import { Band } from "@/components/page-band"
import { getToolForAdmin } from "@/lib/community-tools"

export const metadata: Metadata = {
  title: "Editar herramienta · Administración",
  robots: { index: false },
}

type Props = PageProps<"/admin/herramientas/[id]">

export default function EditToolPage({ params }: Props) {
  return (
    <Band className="py-3 pb-16 md:py-3 md:pb-20">
      <Suspense fallback={<AdminSectionSkeleton />}>
        <EditTool params={params} />
      </Suspense>
    </Band>
  )
}

async function EditTool({ params }: { params: Props["params"] }) {
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const tool = await getToolForAdmin(id)
  if (!tool) notFound()
  return <ToolEditor key={tool.id} tool={tool} />
}
