"use server"

import { refresh } from "next/cache"
import { z } from "zod"

import { TOOL_LIST } from "@/content/herramientas"
import { TOOLS_BUCKET } from "@/lib/community-tools-shared"
import {
  type ContentTable,
  deleteContentRow,
  type DeleteContentResult,
  saveContentRow,
  type SaveContentResult,
} from "@/lib/content-admin"
import { type ToolField, type ToolInput, toolSchema } from "@/lib/validations/content"

const TOOLS_TABLE: ContentTable = {
  table: "community_tools",
  bucket: TOOLS_BUCKET,
  fileColumns: ["file_path", "cover_path"],
  slugMax: 80,
  slugFallback: "herramienta",
  // Direcciones de las herramientas propias del sitio
  reservedSlugs: TOOL_LIST.map((tool) => tool.id),
}

export async function saveTool(id: string | null, input: ToolInput): Promise<SaveContentResult<ToolField>> {
  const parsed = toolSchema.safeParse(input)
  if (!parsed.success) return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors }
  const tool = parsed.data

  const result = await saveContentRow(TOOLS_TABLE, id, {
    title: tool.title,
    accent: tool.accent || null,
    description: tool.description || null,
    action_label: tool.actionLabel || null,
    tone: tool.tone,
    kind: tool.kind,
    url: tool.url || null,
    file_path: tool.filePath,
    cover_path: tool.coverPath,
    status: tool.status,
    published_at: tool.publishedAt,
  })
  if (result.status === "error") return { status: "error", message: result.message }
  refresh()
  return result
}

export async function deleteTool(id: string): Promise<DeleteContentResult> {
  const result = await deleteContentRow(TOOLS_TABLE, id)
  if (result.ok) refresh()
  return result
}
