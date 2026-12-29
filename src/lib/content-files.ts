import { toWebp, type UploadResult } from "@/lib/blog-images"
import { createClient } from "@/lib/supabase/client"

// Archivos que las administradoras suben desde el panel a los buckets privados de Bienestar y
// Herramientas. La RLS de cada bucket solo se lo permite a ellas.

const MB = 1024 * 1024
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const IMAGE_MAX_BYTES = 15 * MB

// Máximo por archivo del plan gratis de Supabase, igual que en el bucket
export const VIDEO_MAX_MB = 50
export const PDF_MAX_MB = 20
export const HTML_MAX_MB = 5

const UPLOAD_ERROR = "No pudimos subir el archivo. Revisá tu conexión y volvé a intentar."

type UploadOptions = {
  bucket: string
  folder: string
  extension: string
  onProgress?: (percent: number) => void
}

// Sube el archivo con un link firmado y XMLHttpRequest, que es lo que permite mostrar el avance.
async function upload(file: Blob, { bucket, folder, extension, onProgress }: UploadOptions): Promise<UploadResult> {
  try {
    const path = `${folder}/${crypto.randomUUID()}.${extension}`
    const { data, error } = await createClient().storage.from(bucket).createSignedUploadUrl(path)
    if (error) throw error

    const form = new FormData()
    form.append("cacheControl", "31536000")
    form.append("", file)
    await new Promise<void>((resolve, reject) => {
      const request = new XMLHttpRequest()
      request.open("PUT", data.signedUrl)
      request.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100))
      }
      request.onload = () =>
        request.status < 300 ? resolve() : reject(new Error(`${request.status} ${request.responseText}`))
      request.onerror = () => reject(new Error("network"))
      request.send(form)
    })
    return { ok: true, path }
  } catch (error) {
    console.error("[upload]", bucket, error)
    return { ok: false, message: UPLOAD_ERROR }
  }
}

// Borra un archivo recién subido que se reemplazó o se quitó antes de guardar.
export async function removeContentFile(bucket: string, path: string) {
  const { error } = await createClient().storage.from(bucket).remove([path])
  if (error) console.error("[removeContentFile]", error.message)
}

export async function uploadCover(bucket: string, file: Blob): Promise<UploadResult> {
  if (!IMAGE_TYPES.includes(file.type)) return { ok: false, message: "Elegí una imagen JPG, PNG o WEBP." }
  if (file.size > IMAGE_MAX_BYTES) return { ok: false, message: "La imagen pesa demasiado. Elegí una de hasta 15 MB." }
  try {
    return await upload(await toWebp(file), { bucket, folder: "portadas", extension: "webp" })
  } catch (error) {
    console.error("[uploadCover]", error)
    return { ok: false, message: "No pudimos abrir esa imagen. Probá con otra." }
  }
}

export async function uploadPdf(bucket: string, file: File, onProgress: (percent: number) => void) {
  if (file.type !== "application/pdf") return { ok: false as const, message: "Elegí un archivo PDF." }
  if (file.size > PDF_MAX_MB * MB) {
    return { ok: false as const, message: `El PDF pesa demasiado. Elegí uno de hasta ${PDF_MAX_MB} MB.` }
  }
  return upload(file, { bucket, folder: "actividades", extension: "pdf", onProgress })
}

export async function uploadVideo(bucket: string, file: File, onProgress: (percent: number) => void) {
  return upload(file, { bucket, folder: "videos", extension: "mp4", onProgress })
}

export async function uploadHtml(bucket: string, file: File): Promise<UploadResult> {
  if (!/\.html?$/i.test(file.name)) return { ok: false, message: "Elegí un archivo que termine en .html." }
  if (file.size > HTML_MAX_MB * MB) {
    return { ok: false, message: `El archivo pesa demasiado. Elegí uno de hasta ${HTML_MAX_MB} MB.` }
  }
  // El bucket acepta exactamente este tipo, sin importar cómo lo informe la computadora
  const html = new Blob([await file.text()], { type: "text/html" })
  return upload(html, { bucket, folder: "paginas", extension: "html" })
}

const VIDEO_READ_MS = 15_000

export type VideoInfo = { ok: true; seconds: number; frame: Blob | null } | { ok: false; message: string }

// Revisa el video antes de subirlo: que se pueda ver en el navegador, cuánto dura y un cuadro para
// proponer como portada.
export async function readVideo(file: File): Promise<VideoInfo> {
  if (file.type !== "video/mp4") {
    return { ok: false, message: "El video tiene que ser MP4. Si es del celular, exportalo o convertilo a MP4." }
  }
  if (file.size > VIDEO_MAX_MB * MB) {
    const size = Math.ceil(file.size / MB)
    return {
      ok: false,
      message: `El video pesa ${size} MB y el máximo es ${VIDEO_MAX_MB} MB. Exportalo en menor calidad (720p).`,
    }
  }

  const url = URL.createObjectURL(file)
  const video = document.createElement("video")
  video.muted = true
  video.playsInline = true
  video.preload = "auto"
  const wait = (event: string) =>
    new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`timeout ${event}`)), VIDEO_READ_MS)
      video.addEventListener(event, () => (clearTimeout(timer), resolve()), { once: true })
      video.addEventListener("error", () => (clearTimeout(timer), reject(new Error("video"))), { once: true })
    })

  try {
    const loaded = wait("loadeddata")
    video.src = url
    await loaded
    // Sin imagen: el formato del video no se puede ver en todos los navegadores
    if (!video.videoWidth || !Number.isFinite(video.duration)) throw new Error("sin imagen")
    const seconds = Math.max(1, Math.round(video.duration))
    const frame = await captureFrame(video, wait).catch(() => null)
    return { ok: true, seconds, frame }
  } catch (error) {
    console.error("[readVideo]", error)
    return { ok: false, message: "No pudimos abrir este video. Exportalo como MP4 (H.264) y volvé a intentar." }
  } finally {
    video.removeAttribute("src")
    URL.revokeObjectURL(url)
  }
}

async function captureFrame(video: HTMLVideoElement, wait: (event: string) => Promise<void>) {
  const seeked = wait("seeked")
  // Unos segundos adentro, para saltear el fundido del comienzo
  video.currentTime = Math.min(3, video.duration / 2)
  await seeked
  const canvas = document.createElement("canvas")
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  canvas.getContext("2d")?.drawImage(video, 0, 0)
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92))
}
