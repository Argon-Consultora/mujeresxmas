"use client"

import { useState } from "react"

import { deleteTool, saveTool } from "@/app/actions/community-tools"
import {
  Checklist,
  ContentActions,
  CoverPreview,
  EditorFrame,
  EditorSection,
  FileSlot,
  PanelCell,
  PublishDateField,
} from "@/components/admin/content/editor-ui"
import { useContentEditor } from "@/components/admin/content/use-content-editor"
import { SelectField } from "@/components/forms/select-field"
import { TextField } from "@/components/forms/text-field"
import { TextareaField } from "@/components/forms/textarea-field"
import { HoverIcon, IconHoverArea, type IconName } from "@/components/icons/hover-icon"
import { CommunityToolCard } from "@/components/tools/tool-card"
import { ROUTES } from "@/config/navigation"
import { toArgentinaInput } from "@/lib/blog-shared"
import { type EditableTool, type ToolKind, type ToolTone, TOOLS_BUCKET } from "@/lib/community-tools-shared"
import { HTML_MAX_MB, uploadCover, uploadHtml } from "@/lib/content-files"
import { cn } from "@/lib/utils"
import { TOOL_LIMITS, type ToolInput, toolSchema } from "@/lib/validations/content"

type Values = {
  title: string
  accent: string
  description: string
  actionLabel: string
  tone: ToolTone
  kind: ToolKind
  url: string
  filePath: string | null
  coverPath: string | null
  publishedLocal: string
}

const toValues = (tool: EditableTool | null): Values => ({
  title: tool?.title ?? "",
  accent: tool?.accent ?? "",
  description: tool?.description ?? "",
  actionLabel: tool?.actionLabel ?? "",
  tone: tool?.tone ?? "green",
  kind: tool?.kind ?? "link",
  url: tool?.url ?? "",
  filePath: tool?.filePath ?? null,
  coverPath: tool?.coverPath ?? null,
  publishedLocal: toArgentinaInput(tool?.publishedAt ?? null),
})

const toInput = (fields: Values, status: ToolInput["status"], publishedAt: string | null): ToolInput => ({
  ...fields,
  status,
  publishedAt,
})

const KINDS: { value: ToolKind; icon: IconName; label: string; text: string }[] = [
  {
    value: "link",
    icon: "link",
    label: "Un link",
    text: "La herramienta ya está en una página. Se abre en otra pestaña.",
  },
  { value: "file", icon: "file-text", label: "Un archivo HTML", text: "El que te da la IA. Se usa adentro del sitio." },
]

// Formulario de una herramienta: de dónde sale, sus textos y cómo se ve la tarjeta.
export function ToolEditor({ tool }: { tool: EditableTool | null }) {
  const id = tool?.id ?? null
  const [initial] = useState(() => toValues(tool))
  const editor = useContentEditor<Values, ToolInput>({
    id,
    initial,
    initialStatus: tool?.status ?? "draft",
    bucket: TOOLS_BUCKET,
    fileFields: ["filePath", "coverPath"],
    listHref: ROUTES.adminHerramientas,
    schema: toolSchema,
    toInput,
    save: saveTool,
    remove: deleteTool,
  })
  const { values, update, setFile, track, notifyError, progress, errorFor } = editor
  const [coverUrl, setCoverUrl] = useState(tool?.coverUrl ?? null)
  const [fileName, setFileName] = useState("Archivo cargado")

  async function pickCover(file: File) {
    const result = await track("cover", () => uploadCover(TOOLS_BUCKET, file))
    if (!result.ok) return notifyError(result.message)
    setFile("coverPath", result.path)
    setCoverUrl(URL.createObjectURL(file))
  }

  async function pickHtml(file: File) {
    const result = await track("file", () => uploadHtml(TOOLS_BUCKET, file))
    if (!result.ok) return notifyError(result.message)
    setFile("filePath", result.path)
    setFileName(file.name)
  }

  return (
    <EditorFrame
      backHref={ROUTES.adminHerramientas}
      backLabel="Volver a las herramientas"
      id={id}
      status={editor.status}
      publishedLocal={values.publishedLocal}
      dirty={editor.dirty}
      pending={editor.pending}
      uploading={editor.uploading}
      onSave={editor.save}
      aside={
        <>
          <PanelCell title="Imagen">
            <FileSlot
              icon="upload"
              label="Subir imagen"
              hint="Opcional: una captura de la herramienta. JPG, PNG o WEBP."
              accept="image/jpeg,image/png,image/webp"
              progress={progress("cover")}
              error={errorFor("coverPath")}
              preview={values.coverPath && <CoverPreview url={coverUrl} />}
              onPick={(file) => void pickCover(file)}
              onRemove={() => setFile("coverPath", null)}
            />
            <SelectField
              label="Color de la tarjeta"
              value={values.tone}
              onChange={(event) => update({ tone: event.target.value as ToolTone })}
            >
              <option value="green">Verde</option>
              <option value="pink">Rosa</option>
            </SelectField>
          </PanelCell>

          <PanelCell title="Antes de publicar">
            <Checklist
              items={[
                { label: "Nombre", done: Boolean(values.title.trim()) },
                { label: "Descripción", done: Boolean(values.description.trim()) },
                values.kind === "link"
                  ? { label: "Link", done: Boolean(values.url.trim()) }
                  : { label: "Archivo", done: Boolean(values.filePath) },
              ]}
            />
          </PanelCell>

          <PanelCell title="Publicación" className="flex-1 md:col-span-2 xl:col-auto">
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
      <EditorSection title="¿Qué vas a subir?">
        <div role="radiogroup" aria-label="Tipo de herramienta" className="grid gap-3 sm:grid-cols-2">
          {KINDS.map((kind) => (
            <IconHoverArea key={kind.value} className="h-full">
              <label
                className={cn(
                  "flex h-full cursor-pointer items-start gap-3 rounded-lg p-4 ring-1 ring-border transition-[box-shadow,background-color] duration-300 has-focus-visible:ring-3 has-focus-visible:ring-ring/40",
                  values.kind === kind.value
                    ? "bg-brand-green/15 ring-2 ring-brand-green-strong"
                    : "hover:bg-foreground/[0.03]"
                )}
              >
                <input
                  type="radio"
                  name="kind"
                  className="sr-only"
                  checked={values.kind === kind.value}
                  onChange={() => update({ kind: kind.value })}
                />
                <HoverIcon name={kind.icon} size={20} className="mt-0.5 shrink-0" />
                <span>
                  <span className="block font-medium">{kind.label}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{kind.text}</span>
                </span>
              </label>
            </IconHoverArea>
          ))}
        </div>

        {values.kind === "link" ? (
          <TextField
            label="Link de la herramienta"
            type="url"
            inputMode="url"
            placeholder="https://"
            maxLength={TOOL_LIMITS.url}
            value={values.url}
            onChange={(event) => update({ url: event.target.value })}
            error={errorFor("url")}
          />
        ) : (
          <FileSlot
            icon="upload"
            label="Elegí el archivo o arrastralo acá"
            hint={`Uno solo, que termine en .html, de hasta ${HTML_MAX_MB} MB`}
            accept=".html,.htm,text/html"
            progress={progress("file")}
            error={errorFor("filePath")}
            preview={
              values.filePath && (
                <div className="flex items-center gap-3 rounded-lg bg-foreground/[0.04] px-4 py-3 text-[15px] font-medium">
                  <HoverIcon name="file-text" size={18} />
                  <span className="truncate">{fileName}</span>
                </div>
              )
            }
            onPick={(file) => void pickHtml(file)}
            onRemove={() => setFile("filePath", null)}
          />
        )}
      </EditorSection>

      <EditorSection title="Los textos">
        <TextField
          label="Nombre"
          placeholder="Mi presupuesto"
          maxLength={TOOL_LIMITS.title}
          value={values.title}
          onChange={(event) => update({ title: event.target.value })}
          error={errorFor("title")}
        />
        <TextareaField
          label="Descripción"
          placeholder="Para qué sirve, en una frase"
          rows={2}
          maxLength={TOOL_LIMITS.description}
          value={values.description}
          onChange={(event) => update({ description: event.target.value })}
          error={errorFor("description")}
        />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
          <TextField
            label="Frase manuscrita (opcional)"
            placeholder="Números claros"
            maxLength={TOOL_LIMITS.accent}
            value={values.accent}
            onChange={(event) => update({ accent: event.target.value })}
            error={errorFor("accent")}
          />
          <TextField
            label="Texto del botón (opcional)"
            placeholder="Abrir herramienta"
            maxLength={TOOL_LIMITS.actionLabel}
            value={values.actionLabel}
            onChange={(event) => update({ actionLabel: event.target.value })}
            error={errorFor("actionLabel")}
          />
        </div>
      </EditorSection>

      <EditorSection title="Así se va a ver">
        {/* Muestra de la tarjeta: no se puede tocar */}
        <div inert className="max-w-xl">
          <CommunityToolCard
            tool={{
              ...values,
              // Sin destino: el link puede estar a medio escribir
              kind: "file",
              slug: "",
              title: values.title.trim() || "Nombre de la herramienta",
              description: values.description.trim() || "Para qué sirve, en una frase.",
              coverUrl: values.coverPath && coverUrl,
            }}
          />
        </div>
      </EditorSection>
    </EditorFrame>
  )
}
