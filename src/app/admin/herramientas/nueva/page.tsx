import type { Metadata } from "next"

import { ToolEditor } from "@/components/admin/content/tool-editor"
import { Band } from "@/components/page-band"

export const metadata: Metadata = {
  title: "Nueva herramienta · Administración",
  robots: { index: false },
}

export default function NewToolPage() {
  return (
    <Band className="py-3 pb-16 md:py-3 md:pb-20">
      <ToolEditor tool={null} />
    </Band>
  )
}
