"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"

import { PostStatusBadge } from "@/components/admin/blog/post-status-badge"
import { ShimmerSubmit } from "@/components/buttons/shimmer-submit"
import { TextField } from "@/components/forms/text-field"
import { HoverIcon, IconHoverArea, type IconName } from "@/components/icons/hover-icon"
import { pillLinkVariants } from "@/components/pill-link"
import { fromArgentinaInput, isFutureDate, postDisplayStatus } from "@/lib/blog-shared"
import type { ContentStatus } from "@/lib/content-status"
import { cn } from "@/lib/utils"

// Piezas comunes de los formularios de Bienestar y Herramientas del panel.

const SECONDARY_BUTTON = pillLinkVariants({ variant: "outline", size: "md", className: "rounded-lg" })
export const SMALL_BUTTON = pillLinkVariants({
  variant: "outline",
  size: "sm",
  className: "cursor-pointer rounded-lg disabled:cursor-wait disabled:opacity-60",
})

// Avisa antes de irse con cambios sin guardar: al cerrar la pestaña y al tocar links del sitio
export function useLeaveWarning(active: boolean) {
  useEffect(() => {
    if (!active) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]")
      if (!link || link.getAttribute("target") === "_blank") return
      if (!window.confirm("Tenés cambios sin guardar. ¿Querés salir igual?")) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload)
      document.removeEventListener("click", onClick, true)
    }
  }, [active])
}

type EditorFrameProps = {
  backHref: string
  backLabel: string
  // null: todavía no se guardó
  id: string | null
  status: ContentStatus
  publishedLocal: string
  dirty: boolean
  pending: boolean
  // Hay un archivo subiendo: no se puede guardar hasta que termine
  uploading: boolean
  onSave: (status: ContentStatus) => void
  aside: React.ReactNode
  children: React.ReactNode
}

// Marco del formulario: acciones siempre a la vista (arriba en escritorio, abajo en el celular), el
// contenido a la izquierda y los datos de publicación a la derecha.
export function EditorFrame({
  backHref,
  backLabel,
  id,
  status,
  publishedLocal,
  dirty,
  pending,
  uploading,
  onSave,
  aside,
  children,
}: EditorFrameProps) {
  const publishedAt = fromArgentinaInput(publishedLocal)
  const blocked = pending || uploading
  return (
    <div className="flex flex-col rounded-xl border border-border bg-background">
      <div className="contents lg:sticky lg:top-[57px] lg:z-30 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:rounded-t-xl lg:border-b lg:border-border lg:bg-background/90 lg:px-6 lg:py-3 lg:backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-3 border-b border-border px-4 py-3 sm:px-6 lg:border-0 lg:p-0">
          <IconHoverArea>
            <Link
              href={backHref}
              aria-label={backLabel}
              title={backLabel}
              className="flex size-10 items-center justify-center rounded-lg ring-1 ring-border transition-colors duration-300 hover:bg-foreground/[0.04]"
            >
              <HoverIcon name="arrow-left" size={16} />
            </Link>
          </IconHoverArea>
          <PostStatusBadge status={postDisplayStatus(status, publishedAt)} />
          <p aria-live="polite" className="text-sm whitespace-nowrap text-muted-foreground">
            {uploading ? "Subiendo archivo…" : dirty ? "Sin guardar" : id ? "Guardado" : "Nueva"}
          </p>
        </div>

        <div className="sticky bottom-0 z-30 order-last flex items-center gap-2 rounded-b-xl border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:justify-end sm:px-6 lg:static lg:order-none lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          {id && (
            <IconHoverArea>
              <Link
                href={`${backHref}/${id}/vista-previa`}
                target="_blank"
                title={dirty ? "Muestra lo último guardado" : undefined}
                aria-label="Vista previa"
                className={cn(SECONDARY_BUTTON, "max-sm:w-10 max-sm:px-0")}
              >
                <HoverIcon name="eye" size={16} />
                <span className="max-sm:hidden">Vista previa</span>
              </Link>
            </IconHoverArea>
          )}
          <button
            type="button"
            disabled={blocked}
            onClick={() => onSave("draft")}
            className={cn(
              SECONDARY_BUTTON,
              "min-w-0 flex-1 cursor-pointer disabled:cursor-wait disabled:opacity-60 max-sm:px-3 sm:flex-none"
            )}
          >
            {status === "draft" ? "Guardar borrador" : "Pasar a borrador"}
          </button>
          <ShimmerSubmit
            size="md"
            pending={pending}
            pendingLabel="Guardando…"
            disabled={uploading}
            className="min-h-10 min-w-0 flex-1 max-sm:px-3 sm:flex-none"
            onClick={() => onSave("published")}
          >
            {status === "published" ? "Actualizar" : isFutureDate(publishedAt) ? "Programar" : "Publicar"}
          </ShimmerSubmit>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-px bg-border xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-10 bg-background p-5 sm:p-8">{children}</div>
        <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-px md:grid-cols-2 xl:flex xl:flex-col">
          {aside}
        </aside>
      </div>
    </div>
  )
}

export function EditorSection({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-5">
      <div>
        <h3 className="font-heading text-xl font-semibold tracking-[-0.01em]">{title}</h3>
        {text && <p className="mt-1 text-[15px] leading-relaxed text-pretty text-muted-foreground">{text}</p>}
      </div>
      {children}
    </section>
  )
}

export function PanelCell({
  title,
  children,
  className,
}: {
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 bg-background p-5", className)}>
      <h3 className="font-heading text-base font-semibold tracking-[-0.01em]">{title}</h3>
      {children}
    </section>
  )
}

export function Checklist({ items }: { items: { label: string; done: boolean }[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2.5 text-sm">
          <span
            aria-hidden
            className={cn("size-2 shrink-0 rounded-full", item.done ? "bg-brand-green" : "bg-foreground/15")}
          />
          <span className={item.done ? "text-foreground" : "text-muted-foreground"}>
            {item.label}
            <span className="sr-only">{item.done ? ": listo" : ": falta"}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export function PublishDateField({
  value,
  onChange,
  error,
}: {
  value: string
  onChange: (value: string) => void
  error?: string
}) {
  return (
    <TextField
      label="Fecha y hora (Argentina)"
      type="datetime-local"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      error={error}
      hint={
        <p className="text-sm leading-snug text-muted-foreground">
          {isFutureDate(fromArgentinaInput(value))
            ? "Va a aparecer sola cuando llegue esta fecha."
            : "Vacía: se publica en el momento. Con una fecha futura, queda programada."}
        </p>
      }
    />
  )
}

// Archivar y eliminar. Eliminar pide confirmar porque también borra los archivos.
export function ContentActions({
  status,
  disabled,
  onArchive,
  onDelete,
}: {
  status: ContentStatus
  disabled: boolean
  onArchive: () => void
  onDelete: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="flex flex-wrap gap-2 border-t border-border pt-4">
      {confirming ? (
        <>
          <p className="w-full text-sm text-muted-foreground">Se borra con sus archivos y no se puede recuperar.</p>
          <button
            type="button"
            disabled={disabled}
            onClick={onDelete}
            className="inline-flex h-9 cursor-pointer items-center rounded-lg bg-destructive px-4 text-sm font-medium text-white transition-opacity duration-300 hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            Sí, eliminar
          </button>
          <button type="button" onClick={() => setConfirming(false)} className={SMALL_BUTTON}>
            Cancelar
          </button>
        </>
      ) : (
        <>
          {status !== "archived" && (
            <button type="button" disabled={disabled} onClick={onArchive} className={SMALL_BUTTON}>
              Archivar
            </button>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={() => setConfirming(true)}
            className="inline-flex h-9 cursor-pointer items-center rounded-lg px-4 text-sm font-medium text-destructive ring-1 ring-destructive/30 transition-colors duration-300 hover:bg-destructive/[0.06] disabled:cursor-wait disabled:opacity-60"
          >
            Eliminar
          </button>
        </>
      )}
    </div>
  )
}

type FileSlotProps = {
  icon: IconName
  label: string
  hint: string
  accept: string
  // Avance de 0 a 100 mientras sube; null si no está subiendo
  progress: number | null
  disabled?: boolean
  error?: string
  // Cómo se ve el archivo ya cargado
  preview: React.ReactNode | null
  onPick: (file: File) => void
  onRemove: () => void
  className?: string
}

// Recuadro para elegir o arrastrar un archivo; una vez cargado, lo muestra con Cambiar y Quitar.
export function FileSlot({
  icon,
  label,
  hint,
  accept,
  progress,
  disabled,
  error,
  preview,
  onPick,
  onRemove,
  className,
}: FileSlotProps) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const uploading = progress !== null
  const locked = uploading || disabled

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {preview && !uploading ? (
        <>
          {preview}
          <div className="flex gap-2">
            <button type="button" disabled={locked} onClick={() => input.current?.click()} className={SMALL_BUTTON}>
              Cambiar
            </button>
            <button type="button" disabled={locked} onClick={onRemove} className={SMALL_BUTTON}>
              Quitar
            </button>
          </div>
        </>
      ) : (
        <IconHoverArea>
          <button
            type="button"
            disabled={locked}
            onClick={() => input.current?.click()}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              const file = event.dataTransfer.files[0]
              if (file && !locked) onPick(file)
            }}
            className={cn(
              "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-foreground/20 bg-foreground/[0.02] px-4 py-8 text-center transition-colors duration-300 outline-none hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-wait",
              dragging && "border-brand-green-strong bg-brand-green/10",
              error && "border-destructive/60",
              className
            )}
          >
            <HoverIcon name={icon} size={24} />
            {uploading ? (
              <>
                <span className="font-medium">{progress < 100 ? `Subiendo… ${progress}%` : "Terminando…"}</span>
                <span
                  role="progressbar"
                  aria-label="Avance de la subida"
                  aria-valuenow={progress}
                  className="mt-1 block h-2 w-full max-w-xs overflow-hidden rounded-sm bg-foreground/10"
                >
                  <span
                    className="block h-full bg-brand-green-strong transition-[width] duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </span>
              </>
            ) : (
              <>
                <span className="font-medium">{label}</span>
                <span className="text-sm text-balance text-muted-foreground">{hint}</span>
              </>
            )}
          </button>
        </IconHoverArea>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <input
        ref={input}
        type="file"
        accept={accept}
        aria-label={label}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (file) onPick(file)
        }}
      />
    </div>
  )
}

export function CoverPreview({ url }: { url: string | null }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-foreground/[0.05]">
      {/* Link firmado o archivo recién elegido: no pasa por el optimizador de imágenes */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="Portada" className="absolute inset-0 size-full object-cover" />}
    </div>
  )
}
