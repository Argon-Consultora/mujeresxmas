import { z } from "zod"

import { slugify } from "@/lib/validations/blog"

// Propuestas de Bienestar y herramientas que se cargan desde el panel. Los límites coinciden con los
// check de las tablas. Un borrador puede estar incompleto; para publicar se exige el resto.

const STATUSES = ["draft", "published", "archived"] as const

// "carpeta/uuid.extensión", como los nombra src/lib/content-files.ts
const filePath = (folder: string, extension: string) =>
  z
    .string()
    .regex(new RegExp(`^${folder}/[0-9a-f-]{36}\\.${extension}$`))
    .nullable()

const text = (label: string, max: number) => z.string().trim().max(max, `${label}: hasta ${max} caracteres`)

const publishFields = {
  status: z.enum(STATUSES),
  publishedAt: z.iso.datetime({ offset: true }).nullable(),
}

export const PROPOSAL_LIMITS = {
  title: 160,
  summary: 300,
  professional: 120,
  videoLabel: 60,
  activityIntro: 600,
  questions: 20,
  question: 400,
}

export const proposalSchema = z
  .object({
    title: text("Título", PROPOSAL_LIMITS.title).min(1, "Escribí un título"),
    summary: text("Frase", PROPOSAL_LIMITS.summary),
    professional: text("Profesional", PROPOSAL_LIMITS.professional),
    year: z.number().int().min(2020).max(2100),
    month: z.number().int().min(1).max(12),
    half: z.union([z.literal(1), z.literal(2)]),
    coverPath: filePath("portadas", "webp"),
    videoPath: filePath("videos", "mp4"),
    videoSeconds: z.number().int().positive().nullable(),
    videoLabel: text("Tipo de video", PROPOSAL_LIMITS.videoLabel),
    pdfPath: filePath("actividades", "pdf"),
    activityIntro: text("Introducción", PROPOSAL_LIMITS.activityIntro),
    // Los renglones vacíos no se guardan
    questions: z
      .array(text("Cada pregunta", PROPOSAL_LIMITS.question))
      .transform((questions) => questions.filter(Boolean))
      .refine((questions) => questions.length <= PROPOSAL_LIMITS.questions, "Hasta 20 preguntas"),
    ...publishFields,
  })
  .superRefine((proposal, ctx) => {
    if (proposal.status !== "published") return
    const need = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message })
    if (!proposal.videoPath) need("videoPath", "Subí el video para publicar")
    if (!proposal.coverPath) need("coverPath", "Subí una portada para publicar")
    if (!proposal.questions.length && !proposal.pdfPath) {
      need("questions", "Escribí al menos una pregunta o subí el PDF de la actividad")
    }
  })

export type ProposalInput = z.input<typeof proposalSchema>
export type ProposalField = keyof ProposalInput

export const TOOL_LIMITS = { title: 80, accent: 40, description: 200, actionLabel: 30, url: 500 }

export const toolSchema = z
  .object({
    title: text("Nombre", TOOL_LIMITS.title).min(1, "Escribí el nombre"),
    accent: text("Frase manuscrita", TOOL_LIMITS.accent),
    description: text("Descripción", TOOL_LIMITS.description),
    actionLabel: text("Botón", TOOL_LIMITS.actionLabel),
    tone: z.enum(["green", "pink"]),
    kind: z.enum(["link", "file"]),
    url: text("Link", TOOL_LIMITS.url).refine(
      (value) => value === "" || (/^https:\/\/\S+$/.test(value) && URL.canParse(value)),
      "Pegá el link completo, que empieza con https://"
    ),
    filePath: filePath("paginas", "html"),
    coverPath: filePath("portadas", "webp"),
    ...publishFields,
  })
  .superRefine((tool, ctx) => {
    if (tool.status !== "published") return
    const need = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message })
    if (!tool.description) need("description", "Contá en una frase para qué sirve")
    if (tool.kind === "link" && !tool.url) need("url", "Pegá el link para publicar")
    if (tool.kind === "file" && !tool.filePath) need("filePath", "Subí el archivo para publicar")
  })

export type ToolInput = z.input<typeof toolSchema>
export type ToolField = keyof ToolInput

// Dirección de la página a partir del título. Con "extra" se evita repetir una que ya existe.
export function contentSlug(title: string, max: number, fallback: string, extra?: string) {
  const base = slugify(title)
    .slice(0, max - 6)
    .replace(/-+$/, "")
  return [base || fallback, extra].filter(Boolean).join("-")
}
