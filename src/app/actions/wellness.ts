"use server"

import { refresh } from "next/cache"
import { z } from "zod"

import {
  type ContentTable,
  deleteContentRow,
  type DeleteContentResult,
  saveContentRow,
  type SaveContentResult,
} from "@/lib/content-admin"
import { type ProposalField, type ProposalInput, proposalSchema } from "@/lib/validations/content"
import { WELLNESS_BUCKET } from "@/lib/wellness-shared"

const PROPOSALS: ContentTable = {
  table: "wellness_proposals",
  bucket: WELLNESS_BUCKET,
  fileColumns: ["cover_path", "video_path", "pdf_path"],
  slugMax: 120,
  slugFallback: "propuesta",
}

export async function saveProposal(id: string | null, input: ProposalInput): Promise<SaveContentResult<ProposalField>> {
  const parsed = proposalSchema.safeParse(input)
  if (!parsed.success) return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors }
  const proposal = parsed.data

  const result = await saveContentRow(PROPOSALS, id, {
    title: proposal.title,
    summary: proposal.summary || null,
    professional: proposal.professional || null,
    year: proposal.year,
    month: proposal.month,
    half: proposal.half,
    cover_path: proposal.coverPath,
    video_path: proposal.videoPath,
    video_seconds: proposal.videoSeconds,
    video_label: proposal.videoLabel || null,
    pdf_path: proposal.pdfPath,
    activity_intro: proposal.activityIntro || null,
    questions: proposal.questions,
    status: proposal.status,
    published_at: proposal.publishedAt,
  })
  if (result.status === "error") {
    if (result.constraint?.includes("period")) {
      return { status: "error", fieldErrors: { half: ["Ya hay una propuesta publicada en esta quincena."] } }
    }
    return { status: "error", message: result.message }
  }
  refresh()
  return result
}

export async function deleteProposal(id: string): Promise<DeleteContentResult> {
  const result = await deleteContentRow(PROPOSALS, id)
  if (result.ok) refresh()
  return result
}
