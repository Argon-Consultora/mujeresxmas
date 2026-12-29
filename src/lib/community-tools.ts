import "server-only"

import { connection } from "next/server"
import { cache } from "react"

import {
  type AdminTool,
  type CommunityTool,
  type EditableTool,
  type ToolKind,
  type ToolTone,
  TOOLS_BUCKET,
} from "@/lib/community-tools-shared"
import type { ContentStatus } from "@/lib/content-status"
import { signFiles } from "@/lib/signed-files"
import { createClient } from "@/lib/supabase/server"

// Lecturas de las herramientas cargadas desde el panel. La RLS muestra lo publicado solo a usuarias
// registradas, y los borradores solo a las administradoras.

type ToolRow = {
  id: string
  slug: string
  title: string
  accent: string | null
  description: string | null
  action_label: string | null
  tone: ToolTone
  kind: ToolKind
  url: string | null
  file_path: string | null
  cover_path: string | null
  status: ContentStatus
  published_at: string | null
  updated_at: string
}

const COLUMNS =
  "id, slug, title, accent, description, action_label, tone, kind, url, file_path, cover_path, status, published_at, updated_at"

// La sesión solo se puede leer en el pedido real, no en el prerender
async function getClient() {
  await connection()
  return process.env.NEXT_PUBLIC_SUPABASE_URL ? createClient() : null
}

const toTool = (row: ToolRow, coverUrl: string | null): CommunityTool => ({
  slug: row.slug,
  title: row.title,
  accent: row.accent,
  description: row.description,
  actionLabel: row.action_label,
  tone: row.tone,
  kind: row.kind,
  url: row.url,
  coverUrl,
})

// Publicadas, de la más nueva a la más vieja. Sin sesión, ninguna. Si algo falla quedan las propias del sitio.
export async function listCommunityTools(): Promise<CommunityTool[]> {
  const supabase = await getClient()
  if (!supabase || !(await supabase.auth.getClaims()).data?.claims) return []
  const { data, error } = await supabase
    .from("community_tools")
    .select(COLUMNS)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
  if (error) {
    console.error("[listCommunityTools]", error.code, error.message)
    return []
  }
  const rows = data as ToolRow[]
  const covers = await signFiles(
    supabase,
    TOOLS_BUCKET,
    rows.map((row) => row.cover_path)
  )
  return rows.map((row) => toTool(row, covers.get(row.cover_path) ?? null))
}

export type ToolWithHtml = CommunityTool & { html: string | null }

type Client = NonNullable<Awaited<ReturnType<typeof getClient>>>

async function withHtml(supabase: Client, row: ToolRow): Promise<ToolWithHtml> {
  let html: string | null = null
  if (row.kind === "file" && row.file_path) {
    const { data, error } = await supabase.storage.from(TOOLS_BUCKET).download(row.file_path)
    if (error) console.error("[withHtml]", error.message)
    html = data ? await data.text() : null
  }
  return { ...toTool(row, null), html }
}

// Cacheada por pedido: la piden la página y sus metadatos
export const getCommunityTool = cache(async (slug: string): Promise<ToolWithHtml | null> => {
  const supabase = await getClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from("community_tools")
    .select(COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .maybeSingle()
  if (error) console.error("[getCommunityTool]", error.code, error.message)
  return data ? withHtml(supabase, data as ToolRow) : null
})

// ─── Panel ───────────────────────────────────────────────────────────────────────────────

export async function listToolsForAdmin(): Promise<AdminTool[] | null> {
  const supabase = await getClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from("community_tools")
    .select(COLUMNS)
    .order("updated_at", { ascending: false })
  if (error) {
    console.error("[listToolsForAdmin]", error.code, error.message)
    return null
  }
  const rows = data as ToolRow[]
  const covers = await signFiles(
    supabase,
    TOOLS_BUCKET,
    rows.map((row) => row.cover_path)
  )
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    kind: row.kind,
    tone: row.tone,
    status: row.status,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    coverUrl: covers.get(row.cover_path) ?? null,
  }))
}

async function findForAdmin(id: string) {
  const supabase = await getClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("community_tools").select(COLUMNS).eq("id", id).maybeSingle()
  if (error) console.error("[findToolForAdmin]", error.code, error.message)
  return data ? { supabase, row: data as ToolRow } : null
}

export async function getToolForAdmin(id: string): Promise<EditableTool | null> {
  const found = await findForAdmin(id)
  if (!found) return null
  const { supabase, row } = found
  const files = await signFiles(supabase, TOOLS_BUCKET, [row.cover_path])
  return {
    id: row.id,
    title: row.title,
    accent: row.accent ?? "",
    description: row.description ?? "",
    actionLabel: row.action_label ?? "",
    tone: row.tone,
    kind: row.kind,
    url: row.url ?? "",
    filePath: row.file_path,
    coverPath: row.cover_path,
    coverUrl: files.get(row.cover_path) ?? null,
    status: row.status,
    publishedAt: row.published_at,
  }
}

// La herramienta como la va a ver una socia, aunque sea un borrador
export async function getToolPreview(id: string): Promise<ToolWithHtml | null> {
  const found = await findForAdmin(id)
  return found && withHtml(found.supabase, found.row)
}
