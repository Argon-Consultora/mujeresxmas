import type { Metadata } from "next"

import { SaleTool } from "@/components/tools/sale-tool"
import { ToolPage } from "@/components/tools/tool-ui"
import { TOOLS } from "@/content/herramientas"

const tool = TOOLS.ganancia

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  robots: { index: false },
}

export default function Page() {
  return (
    <ToolPage tool={tool} note="No incluye los gastos fijos del negocio.">
      <SaleTool />
    </ToolPage>
  )
}
