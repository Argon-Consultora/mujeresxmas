import type { ContentStatus } from "@/lib/content-status"

// Herramientas cargadas desde el panel (supabase/migrations/*_herramientas_comunidad.sql).
// Las dos propias del sitio están en src/content/herramientas.ts.

export const TOOLS_BUCKET = "herramientas"

export type ToolTone = "green" | "pink"
export type ToolKind = "link" | "file"

export type CommunityTool = {
  slug: string
  title: string
  accent: string | null
  description: string | null
  actionLabel: string | null
  tone: ToolTone
  kind: ToolKind
  url: string | null
  coverUrl: string | null
}

export type AdminTool = {
  id: string
  title: string
  kind: ToolKind
  tone: ToolTone
  status: ContentStatus
  publishedAt: string | null
  updatedAt: string
  coverUrl: string | null
}

export type EditableTool = {
  id: string
  title: string
  accent: string
  description: string
  actionLabel: string
  tone: ToolTone
  kind: ToolKind
  url: string
  filePath: string | null
  coverPath: string | null
  coverUrl: string | null
  status: ContentStatus
  publishedAt: string | null
}
