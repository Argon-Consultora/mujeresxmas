import "server-only"

import type { createClient } from "@/lib/supabase/server"

// Links firmados de los buckets privados (Bienestar y Herramientas). Vencen, así no sirven para
// compartirlos para siempre.

type SupabaseClient = Awaited<ReturnType<typeof createClient>>

// Alcanza para ver un video con pausas y volver a la pestaña más tarde
const LINK_SECONDS = 6 * 60 * 60

// Ruta del archivo → link. Los que no se pueden abrir quedan afuera.
export async function signFiles(supabase: SupabaseClient, bucket: string, paths: (string | null)[]) {
  const links = new Map<string | null, string>()
  const wanted = paths.filter((path) => path !== null)
  if (!wanted.length) return links
  const { data, error } = await supabase.storage.from(bucket).createSignedUrls(wanted, LINK_SECONDS)
  if (error) console.error("[signFiles]", bucket, error.message)
  data?.forEach((file) => file.signedUrl && links.set(file.path, file.signedUrl))
  return links
}

export async function signDownload(supabase: SupabaseClient, bucket: string, path: string | null, name: string) {
  if (!path) return null
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, LINK_SECONDS, { download: name })
  if (error) console.error("[signDownload]", bucket, error.message)
  return data?.signedUrl ?? null
}
