import "server-only"

import { connection } from "next/server"
import { cache } from "react"

import { WELLNESS_SAMPLES } from "@/content/bienestar-ejemplos"
import type { ContentStatus } from "@/lib/content-status"
import { signDownload, signFiles } from "@/lib/signed-files"
import { createClient } from "@/lib/supabase/server"
import {
  type AdminProposal,
  type EditableProposal,
  sortByPeriod,
  WELLNESS_BUCKET,
  type WellnessCardData,
  type WellnessPeriod,
  type WellnessProposal,
} from "@/lib/wellness-shared"

// Lecturas de las propuestas de Bienestar (supabase/migrations/*_propuestas_bienestar.sql).
// La RLS muestra lo publicado solo a usuarias registradas. Los archivos están en un bucket privado:
// se abren con links firmados que vencen, así no sirven para compartirlos para siempre.

// Mientras no haya propuestas cargadas, las administradoras ven las de muestra para revisar el formato.
// Para sacarlas: borrar src/content/bienestar-ejemplos.ts, esta función y sus usos.
const getSamples = cache(async (): Promise<WellnessProposal[]> => {
  const samples = sortByPeriod(WELLNESS_SAMPLES)
  if (process.env.NODE_ENV === "development") return samples
  const supabase = await getClient()
  const isAdmin = supabase ? (await supabase.rpc("is_admin")).data === true : false
  return isAdmin ? samples : []
})

// Supabase compara el vencimiento del token con la hora actual: solo puede pasar en el pedido
// real, no en el prerender
async function getClient() {
  await connection()
  return process.env.NEXT_PUBLIC_SUPABASE_URL ? createClient() : null
}

type SupabaseClient = Awaited<ReturnType<typeof createClient>>

type CardRow = {
  slug: string
  title: string
  summary: string | null
  professional: string | null
  year: number
  month: number
  half: WellnessPeriod["half"]
  cover_path: string | null
  video_seconds: number | null
}

type ProposalRow = CardRow & {
  video_path: string | null
  video_label: string | null
  pdf_path: string | null
  activity_intro: string | null
  questions: string[]
}

const CARD_COLUMNS = "slug, title, summary, professional, year, month, half, cover_path, video_seconds"
const PROPOSAL_COLUMNS = `${CARD_COLUMNS}, video_path, video_label, pdf_path, activity_intro, questions`

const toCard = (row: CardRow, coverUrl: string | null): WellnessCardData => ({
  slug: row.slug,
  title: row.title,
  summary: row.summary,
  professional: row.professional,
  period: { year: row.year, month: row.month, half: row.half },
  coverUrl,
  videoSeconds: row.video_seconds,
})

// Publicadas cuya fecha ya llegó, de la más nueva a la más vieja. El filtro está también acá porque
// la RLS les deja ver los borradores a las administradoras.
export async function listProposals(): Promise<WellnessCardData[] | null> {
  const supabase = await getClient()
  if (!supabase) return getSamples()
  const { data, error } = await supabase
    .from("wellness_proposals")
    .select(CARD_COLUMNS)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("year", { ascending: false })
    .order("month", { ascending: false })
    .order("half", { ascending: false })
  if (error) {
    console.error("[listProposals]", error.code, error.message)
    const samples = await getSamples()
    return samples.length ? samples : null
  }
  if (!data.length) return getSamples()

  const rows = data as CardRow[]
  const covers = await signFiles(
    supabase,
    WELLNESS_BUCKET,
    rows.map((row) => row.cover_path)
  )
  return rows.map((row) => toCard(row, covers.get(row.cover_path) ?? null))
}

// Una propuesta completa. Cacheada por pedido: la piden la página y sus metadatos.
export const getProposal = cache(async (slug: string): Promise<WellnessProposal | null> => {
  const findSample = async () => (await getSamples()).find((proposal) => proposal.slug === slug) ?? null
  const supabase = await getClient()
  if (!supabase) return findSample()
  const { data, error } = await supabase
    .from("wellness_proposals")
    .select(PROPOSAL_COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .maybeSingle()
  if (error) console.error("[getProposal]", error.code, error.message)
  if (!data) return findSample()

  return toProposal(supabase, data as ProposalRow)
})

async function toProposal(supabase: SupabaseClient, row: ProposalRow): Promise<WellnessProposal> {
  const [files, pdfUrl] = await Promise.all([
    signFiles(supabase, WELLNESS_BUCKET, [row.cover_path, row.video_path]),
    signDownload(supabase, WELLNESS_BUCKET, row.pdf_path, `actividad-${row.slug}.pdf`),
  ])
  const coverUrl = files.get(row.cover_path) ?? null
  const videoUrl = files.get(row.video_path) ?? null

  return {
    ...toCard(row, coverUrl),
    videoUrl,
    videoLabel: row.video_label,
    activity: { intro: row.activity_intro, questions: row.questions, pdfUrl },
  }
}

// ─── Panel ───────────────────────────────────────────────────────────────────────────────
// La RLS les deja ver los borradores solo a las administradoras.

type AdminRow = { id: string; status: ContentStatus; published_at: string | null }
const ADMIN_COLUMNS = "id, status, published_at"

export async function listProposalsForAdmin(): Promise<AdminProposal[] | null> {
  const supabase = await getClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from("wellness_proposals")
    .select(`${ADMIN_COLUMNS}, ${CARD_COLUMNS}`)
    .order("year", { ascending: false })
    .order("month", { ascending: false })
    .order("half", { ascending: false })
  if (error) {
    console.error("[listProposalsForAdmin]", error.code, error.message)
    return null
  }
  const rows = data as unknown as (AdminRow & CardRow)[]
  const covers = await signFiles(
    supabase,
    WELLNESS_BUCKET,
    rows.map((row) => row.cover_path)
  )
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    professional: row.professional,
    period: { year: row.year, month: row.month, half: row.half },
    coverUrl: covers.get(row.cover_path) ?? null,
    status: row.status,
    publishedAt: row.published_at,
  }))
}

async function findForAdmin(id: string) {
  const supabase = await getClient()
  if (!supabase) return null
  const { data, error } = await supabase
    .from("wellness_proposals")
    .select(`${ADMIN_COLUMNS}, ${PROPOSAL_COLUMNS}`)
    .eq("id", id)
    .maybeSingle()
  if (error) console.error("[findForAdmin]", error.code, error.message)
  return data ? { supabase, row: data as unknown as AdminRow & ProposalRow } : null
}

export async function getProposalForAdmin(id: string): Promise<EditableProposal | null> {
  const found = await findForAdmin(id)
  if (!found) return null
  const { supabase, row } = found
  const files = await signFiles(supabase, WELLNESS_BUCKET, [row.cover_path, row.video_path, row.pdf_path])
  return {
    id: row.id,
    title: row.title,
    summary: row.summary ?? "",
    professional: row.professional ?? "",
    period: { year: row.year, month: row.month, half: row.half },
    coverPath: row.cover_path,
    coverUrl: files.get(row.cover_path) ?? null,
    videoPath: row.video_path,
    videoUrl: files.get(row.video_path) ?? null,
    videoSeconds: row.video_seconds,
    videoLabel: row.video_label ?? "",
    pdfPath: row.pdf_path,
    pdfUrl: files.get(row.pdf_path) ?? null,
    activityIntro: row.activity_intro ?? "",
    questions: row.questions,
    status: row.status,
    publishedAt: row.published_at,
  }
}

// La propuesta como la va a ver una socia, aunque sea un borrador
export async function getProposalPreview(id: string): Promise<WellnessProposal | null> {
  const found = await findForAdmin(id)
  return found && toProposal(found.supabase, found.row)
}
