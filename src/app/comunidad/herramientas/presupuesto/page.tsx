import type { Metadata } from "next"

import { QuoteTool } from "@/components/tools/quote-tool"
import { ToolPage } from "@/components/tools/tool-ui"
import { TOOLS } from "@/content/herramientas"

const tool = TOOLS.presupuesto

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  robots: { index: false },
}

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <QuoteTool />
    </ToolPage>
  )
}
