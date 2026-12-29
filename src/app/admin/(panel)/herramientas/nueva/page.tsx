import type { Metadata } from "next"

import { AdminBlock } from "@/components/admin/admin-ui"
import { ToolEditor } from "@/components/admin/content/tool-editor"

export const metadata: Metadata = {
  title: "Nueva herramienta · Administración",
  robots: { index: false },
}

export default function NewToolPage() {
  return (
    <AdminBlock>
      <ToolEditor tool={null} />
    </AdminBlock>
  )
}
