"use client"

import { useState } from "react"

import { deleteProposal, saveProposal } from "@/app/actions/wellness"
import {
  Checklist,
  ContentActions,
  CoverPreview,
  EditorFrame,
  EditorSection,
  FileSlot,
  PanelCell,
  PublishDateField,
  SMALL_BUTTON,
} from "@/components/admin/content/editor-ui"
import { useContentEditor } from "@/components/admin/content/use-content-editor"
import { SelectField } from "@/components/forms/select-field"
import { TextField } from "@/components/forms/text-field"
import { TextareaField } from "@/components/forms/textarea-field"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { ROUTES } from "@/config/navigation"
import { toArgentinaInput } from "@/lib/blog-shared"
import { PDF_MAX_MB, readVideo, uploadCover, uploadPdf, uploadVideo, VIDEO_MAX_MB } from "@/lib/content-files"
import { cn } from "@/lib/utils"
import { PROPOSAL_LIMITS, type ProposalInput, proposalSchema } from "@/lib/validations/content"
import {
  durationLabel,
  type EditableProposal,
  MONTHS,
  WELLNESS_BUCKET,
  type WellnessPeriod,
} from "@/lib/wellness-shared"

type Question = { key: string; text: string }

type Values = {
  title: string
  summary: string
  professional: string
  year: number
  month: number
  half: WellnessPeriod["half"]
  coverPath: string | null
  videoPath: string | null
  videoSeconds: number | null
  videoLabel: string
  pdfPath: string | null
  activityIntro: string
  questions: Question[]
  publishedLocal: string
}

const toQuestion = (text: string, index: number): Question => ({ key: `q${index}`, text })

const toValues = (proposal: EditableProposal | null, period: WellnessPeriod): Values => ({
  title: proposal?.title ?? "",
  summary: proposal?.summary ?? "",
  professional: proposal?.professional ?? "",
  ...(proposal?.period ?? period),
  coverPath: proposal?.coverPath ?? null,
  videoPath: proposal?.videoPath ?? null,
  videoSeconds: proposal?.videoSeconds ?? null,
  videoLabel: proposal?.videoLabel ?? "",
  pdfPath: proposal?.pdfPath ?? null,
  activityIntro: proposal?.activityIntro ?? "",
  questions: (proposal?.questions.length ? proposal.questions : [""]).map(toQuestion),
  publishedLocal: toArgentinaInput(proposal?.publishedAt ?? null),
})

const toInput = (
  { questions, ...fields }: Values,
  status: ProposalInput["status"],
  publishedAt: string | null
): ProposalInput => ({ ...fields, questions: questions.map((question) => question.text), status, publishedAt })

// Formulario de una propuesta quincenal: el video, los textos y la actividad.
export function ProposalEditor({ proposal, period }: { proposal: EditableProposal | null; period: WellnessPeriod }) {
  const id = proposal?.id ?? null
  const [initial] = useState(() => toValues(proposal, period))
  const editor = useContentEditor<Values, ProposalInput>({
    id,
    initial,
    initialStatus: proposal?.status ?? "draft",
    bucket: WELLNESS_BUCKET,
    fileFields: ["coverPath", "videoPath", "pdfPath"],
    listHref: ROUTES.adminBienestar,
    schema: proposalSchema,
    toInput,
    save: saveProposal,
    remove: deleteProposal,
  })
  const { values, update, setFile, track, notifyError, progress, errorFor } = editor

  // Para mostrar los archivos: el link guardado o el recién elegido
  const [coverUrl, setCoverUrl] = useState(proposal?.coverUrl ?? null)
  const [videoUrl, setVideoUrl] = useState(proposal?.videoUrl ?? null)
  const [pdf, setPdf] = useState({ url: proposal?.pdfUrl ?? null, name: "Actividad en PDF" })

  async function pickCover(image: Blob) {
    const result = await track("cover", () => uploadCover(WELLNESS_BUCKET, image))
    if (!result.ok) return notifyError(result.message)
    setFile("coverPath", result.path)
    setCoverUrl(URL.createObjectURL(image))
  }

  async function pickVideo(file: File) {
    const uploaded = await track("video", async (onProgress) => {
      const info = await readVideo(file)
      if (!info.ok) return info
      const result = await uploadVideo(WELLNESS_BUCKET, file, onProgress)
      return result.ok ? { ...info, path: result.path } : result
    })
    if (!uploaded.ok) return notifyError(uploaded.message)
    setFile("videoPath", uploaded.path, { videoSeconds: uploaded.seconds })
    setVideoUrl(URL.createObjectURL(file))
    // Sin portada, se propone un cuadro del video
    if (!values.coverPath && uploaded.frame) await pickCover(uploaded.frame)
  }

  async function pickPdf(file: File) {
    const result = await track("pdf", (onProgress) => uploadPdf(WELLNESS_BUCKET, file, onProgress))
    if (!result.ok) return notifyError(result.message)
    setFile("pdfPath", result.path)
    setPdf({ url: URL.createObjectURL(file), name: file.name })
  }

  const written = values.questions.filter((question) => question.text.trim())
  const setQuestions = (questions: Question[]) => update({ questions })
  const years = [...new Set([period.year - 1, period.year, period.year + 1, values.year])].sort()

  return (
    <EditorFrame
      backHref={ROUTES.adminBienestar}
      backLabel="Volver a las propuestas"
      id={id}
      status={editor.status}
      publishedLocal={values.publishedLocal}
      dirty={editor.dirty}
      pending={editor.pending}
      uploading={editor.uploading}
      onSave={editor.save}
      aside={
        <>
          <PanelCell title="Quincena">
            <SelectField
              label="Quincena"
              value={values.half}
              onChange={(event) => update({ half: event.target.value === "1" ? 1 : 2 })}
              error={errorFor("half")}
            >
              <option value={1}>Primera</option>
              <option value={2}>Segunda</option>
            </SelectField>
            <div className="grid grid-cols-2 gap-3">
              <SelectField
                label="Mes"
                value={values.month}
                onChange={(event) => update({ month: Number(event.target.value), half: values.half })}
              >
                {MONTHS.map((month, index) => (
                  <option key={month} value={index + 1}>
                    {month[0].toUpperCase() + month.slice(1)}
                  </option>
                ))}
              </SelectField>
              <SelectField
                label="Año"
                value={values.year}
                onChange={(event) => update({ year: Number(event.target.value), half: values.half })}
              >
                {years.map((year) => (
                  <option key={year}>{year}</option>
                ))}
              </SelectField>
            </div>
          </PanelCell>

          <PanelCell title="Portada">
            <FileSlot
              icon="upload"
              label="Subir portada"
              hint="JPG, PNG o WEBP, apaisada. Si no subís una, usamos una imagen del video."
              accept="image/jpeg,image/png,image/webp"
              progress={progress("cover")}
              disabled={progress("video") !== null}
              error={errorFor("coverPath")}
              preview={values.coverPath && <CoverPreview url={coverUrl} />}
              onPick={(file) => void pickCover(file)}
              onRemove={() => setFile("coverPath", null)}
            />
          </PanelCell>

          <PanelCell title="Antes de publicar">
            <Checklist
              items={[
                { label: "Título", done: Boolean(values.title.trim()) },
                { label: "Video", done: Boolean(values.videoPath) },
                { label: "Portada", done: Boolean(values.coverPath) },
                { label: "Actividad (preguntas o PDF)", done: written.length > 0 || Boolean(values.pdfPath) },
              ]}
            />
          </PanelCell>

          <PanelCell title="Publicación" className="flex-1">
            <PublishDateField
              value={values.publishedLocal}
              onChange={(publishedLocal) => update({ publishedLocal })}
              error={errorFor("publishedAt")}
            />
            {id && (
              <ContentActions
                status={editor.status}
                disabled={editor.pending || editor.uploading}
                onArchive={() => editor.save("archived")}
                onDelete={editor.remove}
              />
            )}
          </PanelCell>
        </>
      }
    >
      <EditorSection title="El video">
        <FileSlot
          icon="play"
          label="Elegí el video o arrastralo acá"
          hint={`MP4 de hasta ${VIDEO_MAX_MB} MB`}
          accept="video/mp4"
          progress={progress("video")}
          disabled={progress("cover") !== null}
          error={errorFor("videoPath")}
          className="aspect-video max-h-80"
          preview={
            values.videoPath && (
              <video
                controls
                playsInline
                preload="metadata"
                src={videoUrl ?? undefined}
                className="aspect-video w-full rounded-lg bg-primary object-contain"
              />
            )
          }
          onPick={(file) => void pickVideo(file)}
          onRemove={() => setFile("videoPath", null, { videoSeconds: null })}
        />
        {values.videoSeconds && (
          <p className="text-sm text-muted-foreground">Dura {durationLabel(values.videoSeconds)}.</p>
        )}
      </EditorSection>

      <EditorSection title="La propuesta">
        <TextareaField
          label="Título"
          placeholder="¿Estoy construyendo la vida que quiero?"
          rows={1}
          maxLength={PROPOSAL_LIMITS.title}
          value={values.title}
          onChange={(event) => update({ title: event.target.value.replace(/\s*\n\s*/g, " ") })}
          error={errorFor("title")}
          className="min-h-14 resize-none font-heading text-xl font-semibold tracking-[-0.01em] field-sizing-content sm:text-xl"
        />
        <TextareaField
          label="Frase corta (opcional)"
          placeholder="De qué se trata, en una o dos líneas"
          rows={2}
          maxLength={PROPOSAL_LIMITS.summary}
          value={values.summary}
          onChange={(event) => update({ summary: event.target.value })}
          error={errorFor("summary")}
        />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
          <TextField
            label="Profesional (opcional)"
            placeholder="Nombre de quien acompaña"
            maxLength={PROPOSAL_LIMITS.professional}
            value={values.professional}
            onChange={(event) => update({ professional: event.target.value })}
            error={errorFor("professional")}
          />
          <TextField
            label="Tipo de video (opcional)"
            placeholder="Reflexión guiada"
            maxLength={PROPOSAL_LIMITS.videoLabel}
            value={values.videoLabel}
            onChange={(event) => update({ videoLabel: event.target.value })}
            error={errorFor("videoLabel")}
          />
        </div>
      </EditorSection>

      <EditorSection title="La actividad" text="Escribí las preguntas, subí un PDF, o las dos cosas.">
        <TextareaField
          label="Introducción (opcional)"
          placeholder="Buscá un momento tranquilo…"
          rows={3}
          maxLength={PROPOSAL_LIMITS.activityIntro}
          value={values.activityIntro}
          onChange={(event) => update({ activityIntro: event.target.value })}
          error={errorFor("activityIntro")}
        />

        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className="mb-2 text-sm font-medium">Preguntas</legend>
          {values.questions.map((question, index) => (
            <div key={question.key} className="flex items-start gap-2">
              <textarea
                aria-label={`Pregunta ${index + 1}`}
                placeholder={`Pregunta ${index + 1}`}
                rows={1}
                maxLength={PROPOSAL_LIMITS.question}
                value={question.text}
                onChange={(event) =>
                  setQuestions(
                    values.questions.map((item) =>
                      item.key === question.key ? { ...item, text: event.target.value } : item
                    )
                  )
                }
                className="min-h-12 min-w-0 flex-1 resize-none rounded-lg border border-border bg-background/70 px-4 py-3 text-base transition-[border-color,box-shadow] duration-300 ease-premium outline-none field-sizing-content placeholder:text-muted-foreground/70 hover:border-foreground/20 focus:border-foreground/30 focus:ring-4 focus:ring-ring/15 sm:text-[15px]"
              />
              {values.questions.length > 1 && (
                <IconHoverArea>
                  <button
                    type="button"
                    aria-label={`Quitar la pregunta ${index + 1}`}
                    title="Quitar"
                    onClick={() => setQuestions(values.questions.filter((item) => item.key !== question.key))}
                    className="flex size-12 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-300 hover:bg-foreground/[0.05] hover:text-foreground"
                  >
                    <HoverIcon name="x" size={16} />
                  </button>
                </IconHoverArea>
              )}
            </div>
          ))}
          {errorFor("questions") && (
            <p role="alert" className="text-sm text-destructive">
              {errorFor("questions")}
            </p>
          )}
          {values.questions.length < PROPOSAL_LIMITS.questions && (
            <IconHoverArea className="self-start">
              <button
                type="button"
                onClick={() => setQuestions([...values.questions, { key: crypto.randomUUID(), text: "" }])}
                className={cn(SMALL_BUTTON, "h-10")}
              >
                <HoverIcon name="plus" size={14} />
                Agregar pregunta
              </button>
            </IconHoverArea>
          )}
        </fieldset>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">PDF para descargar (opcional)</p>
          <FileSlot
            icon="file-text"
            label="Elegí el PDF o arrastralo acá"
            hint={`Hasta ${PDF_MAX_MB} MB`}
            accept="application/pdf"
            progress={progress("pdf")}
            error={errorFor("pdfPath")}
            className="py-6"
            preview={
              values.pdfPath && (
                <a
                  href={pdf.url ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg bg-foreground/[0.04] px-4 py-3 text-[15px] font-medium underline-offset-4 hover:underline"
                >
                  <HoverIcon name="file-text" size={18} />
                  <span className="truncate">{pdf.name}</span>
                </a>
              )
            }
            onPick={(file) => void pickPdf(file)}
            onRemove={() => setFile("pdfPath", null)}
          />
        </div>
      </EditorSection>
    </EditorFrame>
  )
}
