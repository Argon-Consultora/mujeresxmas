import "server-only"

import { z } from "zod"

import { getAdminView } from "@/lib/admin"
import { createClient } from "@/lib/supabase/server"
import { contentSlug } from "@/lib/validations/content"

// Guardar y borrar contenido del panel con archivos en un bucket privado. Lo comparten las acciones de
// Bienestar y de Herramientas; los permisos los exige también la RLS.

const UNIQUE_VIOLATION = "23505"
const NOT_ADMIN = "Solo las administradoras pueden gestionar este contenido."

type ContentTable = {
  table: "wellness_proposals" | "community_tools"
  bucket: string
  // Columnas con rutas de archivos, para borrar los que se reemplazan
  fileColumns: readonly string[]
  slugMax: number
  slugFallback: string
  reservedSlugs?: readonly string[]
}

export type SaveContentResult<Field extends string> =
  | { status: "saved"; id: string; publishedAt: string | null }
  | { status: "error"; message?: string; fieldErrors?: Partial<Record<Field, string[]>> }

type ContentRow = Record<string, unknown> & { title: string; status: string; published_at: string | null }

type SavedRow = Record<string, unknown> & { id: string }

export type SaveRowResult =
  | { status: "saved"; id: string; publishedAt: string | null }
  | { status: "error"; message: string; constraint?: string }

export async function saveContentRow(
  config: ContentTable,
  id: string | null,
  input: ContentRow
): Promise<SaveRowResult> {
  if ((await getAdminView()) !== "admin") return { status: "error", message: NOT_ADMIN }
  if (id !== null && !z.uuid().safeParse(id).success) return { status: "error", message: "Contenido no válido." }

  const supabase = await createClient()
  const publishedAt =
    input.status === "published" ? (input.published_at ?? new Date().toISOString()) : input.published_at

  let previous: SavedRow | null = null
  if (id) {
    const columns = ["id", "slug", "published_at", ...config.fileColumns].join(", ")
    const { data, error } = await supabase.from(config.table).select(columns).eq("id", id).maybeSingle()
    if (error || !data) {
      if (error) console.error("[saveContentRow]", config.table, error.code, error.message)
      return { status: "error", message: "No encontramos este contenido. Volvé a la lista e intentá de nuevo." }
    }
    previous = data as unknown as SavedRow
  }

  // Una vez que tuvo fecha de publicación, la dirección no cambia: los links compartidos siguen andando
  const keepsSlug = Boolean(previous?.published_at)
  const userId = id ? null : ((await supabase.auth.getClaims()).data?.claims?.sub ?? null)

  const write = (extra?: string) => {
    const row = {
      ...input,
      published_at: publishedAt,
      ...(keepsSlug ? {} : { slug: contentSlug(input.title, config.slugMax, config.slugFallback, extra) }),
    }
    return id
      ? supabase.from(config.table).update(row).eq("id", id).select("id").maybeSingle()
      : supabase
          .from(config.table)
          .insert({ ...row, created_by: userId })
          .select("id")
          .maybeSingle()
  }
  const suffix = () => crypto.randomUUID().slice(0, 4)

  const reserved = config.reservedSlugs?.includes(contentSlug(input.title, config.slugMax, config.slugFallback))
  let { data, error } = await write(reserved ? suffix() : undefined)
  if (error?.code === UNIQUE_VIOLATION && error.message.includes("slug")) ({ data, error } = await write(suffix()))

  if (error || !data) {
    if (error) console.error("[saveContentRow]", config.table, error.code, error.message)
    return {
      status: "error",
      message: "No pudimos guardar los cambios. Volvé a intentar.",
      constraint: error?.code === UNIQUE_VIOLATION ? error.message : undefined,
    }
  }

  if (previous) {
    const removed = config.fileColumns
      .filter((column) => previous[column] && previous[column] !== input[column])
      .map((column) => previous[column] as string)
    if (removed.length) await supabase.storage.from(config.bucket).remove(removed)
  }

  return { status: "saved", id: data.id as string, publishedAt }
}

export type DeleteContentResult = { ok: true } | { ok: false; message: string }

export async function deleteContentRow(config: ContentTable, id: string): Promise<DeleteContentResult> {
  if ((await getAdminView()) !== "admin") return { ok: false, message: NOT_ADMIN }
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "Contenido no válido." }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from(config.table)
    .delete()
    .eq("id", id)
    .select(["id", ...config.fileColumns].join(", "))
    .maybeSingle()
  if (error || !data) {
    if (error) console.error("[deleteContentRow]", config.table, error.code, error.message)
    return { ok: false, message: "No pudimos borrarlo. Volvé a intentar." }
  }
  const row = data as unknown as SavedRow
  const files = config.fileColumns.flatMap((column) => (row[column] as string | null) ?? [])
  if (files.length) await supabase.storage.from(config.bucket).remove(files)
  return { ok: true }
}

export type { ContentTable }
