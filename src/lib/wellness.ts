import "server-only"

import { connection } from "next/server"
import { cache } from "react"

import { WELLNESS_SAMPLES } from "@/content/bienestar-ejemplos"
import { createClient } from "@/lib/supabase/server"
import {
  sortByPeriod,
  WELLNESS_BUCKET,
  type WellnessCardData,
  type WellnessPeriod,
  type WellnessProposal,
} from "@/lib/wellness-shared"

// Lecturas de las propuestas de Bienestar (supabase/migrations/*_propuestas_bienestar.sql).
// La RLS muestra lo publicado solo a usuarias registradas. Los archivos están en un bucket privado:
// se abren con links firmados que vencen, así no sirven para compartirlos para siempre.

// Alcanza para ver el video con pausas y volver a la pestaña más tarde
const LINK_SECONDS = 6 * 60 * 60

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
  const paths = rows.flatMap((row) => row.cover_path ?? [])
  const covers = new Map<string | null, string>()
  if (paths.length) {
    const signed = await supabase.storage.from(WELLNESS_BUCKET).createSignedUrls(paths, LINK_SECONDS)
    if (signed.error) console.error("[listProposals] portadas", signed.error.message)
    signed.data?.forEach((file) => file.signedUrl && covers.set(file.path, file.signedUrl))
  }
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

  const row = data as ProposalRow
  const sign = async (path: string | null, download?: string) => {
    if (!path) return null
    const signed = await supabase.storage.from(WELLNESS_BUCKET).createSignedUrl(path, LINK_SECONDS, { download })
    if (signed.error) console.error("[getProposal] archivo", signed.error.message)
    return signed.data?.signedUrl ?? null
  }
  const [coverUrl, videoUrl, pdfUrl] = await Promise.all([
    sign(row.cover_path),
    sign(row.video_path),
    sign(row.pdf_path, `actividad-${row.slug}.pdf`),
  ])

  return {
    ...toCard(row, coverUrl),
    videoUrl,
    videoLabel: row.video_label,
    activity: { intro: row.activity_intro, questions: row.questions, pdfUrl },
  }
})
