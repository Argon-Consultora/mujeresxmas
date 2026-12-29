"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { z } from "zod"

import { useLeaveWarning } from "@/components/admin/content/editor-ui"
import { useToast } from "@/components/toast/toaster"
import { fromArgentinaInput, isFutureDate, toArgentinaInput } from "@/lib/blog-shared"
import { removeContentFile } from "@/lib/content-files"
import type { ContentStatus } from "@/lib/content-status"
import { tryAction } from "@/lib/try-action"

type SaveResult = {
  status: "saved" | "error"
  id?: string
  publishedAt?: string | null
  message?: string
  fieldErrors?: Record<string, string[] | undefined>
}

type Options<Values, Input> = {
  id: string | null
  initial: Values
  initialStatus: ContentStatus
  bucket: string
  // Campos con rutas de archivos dentro del bucket
  fileFields: readonly (keyof Values & string)[]
  listHref: string
  schema: z.ZodType<unknown, Input>
  toInput: (values: Values, status: ContentStatus, publishedAt: string | null) => Input
  save: (id: string | null, input: Input) => Promise<SaveResult>
  remove: (id: string) => Promise<{ ok: true } | { ok: false; message: string }>
}

// Estado de un formulario del panel con archivos: valores, errores, cambios sin guardar y el borrado de
// los archivos que se suben y se descartan antes de guardar.
export function useContentEditor<Values extends { publishedLocal: string }, Input>(options: Options<Values, Input>) {
  const { id, bucket, fileFields, listHref } = options
  const router = useRouter()
  const { toast } = useToast()
  const [pending, startTransition] = useTransition()
  const [values, setValues] = useState(options.initial)
  const [saved, setSaved] = useState(options.initial)
  const [status, setStatus] = useState(options.initialStatus)
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({})
  // Avance de cada archivo que está subiendo
  const [uploads, setUploads] = useState<Record<string, number>>({})

  const uploading = Object.keys(uploads).length > 0
  const dirty = JSON.stringify(values) !== JSON.stringify(saved)
  useLeaveWarning(dirty || uploading)

  function update(changes: Partial<Values>) {
    setValues((prev) => ({ ...prev, ...changes }))
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(Object.keys(changes).map((key) => [key, undefined])) }))
  }

  function notifyError(message: string) {
    toast({ id: "content-editor", tone: "error", title: "Algo no salió bien", message })
  }

  // Un archivo que nunca se guardó no lo usa nadie más: se borra al reemplazarlo
  function setFile(field: keyof Values & string, path: string | null, changes: Partial<Values> = {}) {
    const current = values[field] as string | null
    if (current && current !== path && current !== saved[field]) void removeContentFile(bucket, current)
    update({ ...changes, [field]: path } as Partial<Values>)
  }

  async function track<T>(field: string, run: (onProgress: (percent: number) => void) => Promise<T>) {
    const report = (percent: number) => setUploads((prev) => ({ ...prev, [field]: percent }))
    report(0)
    try {
      return await run(report)
    } finally {
      setUploads((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== field)))
    }
  }

  function save(nextStatus: ContentStatus) {
    const input = options.toInput(values, nextStatus, fromArgentinaInput(values.publishedLocal))
    const parsed = options.schema.safeParse(input)
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors as Record<string, string[]>)
      notifyError("Revisá los campos marcados en rojo.")
      return
    }
    startTransition(async () => {
      const result = await tryAction(() => options.save(id, input), (message) => ({ status: "error" as const, message }))
      if (result.status === "error") {
        setErrors(result.fieldErrors ?? {})
        notifyError(result.message ?? "Revisá los campos marcados en rojo.")
        return
      }
      const next = { ...values, publishedLocal: toArgentinaInput(result.publishedAt ?? null) }
      setValues(next)
      setSaved(next)
      setStatus(nextStatus)
      setErrors({})
      toast({
        id: "content-editor",
        tone: "success",
        title: "Listo",
        message:
          nextStatus === "published"
            ? isFutureDate(result.publishedAt ?? null)
              ? "Quedó programada."
              : "Ya está publicada."
            : nextStatus === "archived"
              ? "Quedó archivada."
              : "Guardamos el borrador.",
      })
      // La primera vez que se guarda pasa a tener su propia dirección
      if (!id) router.replace(`${listHref}/${result.id}`)
    })
  }

  function remove() {
    if (!id) return
    startTransition(async () => {
      const result = await tryAction(() => options.remove(id), (message) => ({ ok: false as const, message }))
      if (!result.ok) {
        notifyError(result.message)
        return
      }
      // Lo que se subió y no se llegó a guardar
      for (const field of fileFields) {
        const path = values[field] as string | null
        if (path && path !== saved[field]) void removeContentFile(bucket, path)
      }
      router.push(listHref)
    })
  }

  return {
    values,
    update,
    setFile,
    status,
    pending,
    uploading,
    dirty,
    save,
    remove,
    track,
    notifyError,
    progress: (field: string) => uploads[field] ?? null,
    errorFor: (field: string) => errors[field]?.[0],
  }
}
