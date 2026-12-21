"use server"

import { refresh } from "next/cache"

import { getAdminView } from "@/lib/admin"
import { AUTO_EMAILS_KEY } from "@/lib/site-settings"
import { createClient } from "@/lib/supabase/server"

export type AutoEmailsResult = { status: "done"; enabled: boolean } | { status: "error"; message: string }

// Prende o apaga los correos automáticos. Solo administradoras (también lo exige la RLS de site_texts).
export async function setAutoEmails(enabled: boolean): Promise<AutoEmailsResult> {
  if ((await getAdminView()) !== "admin") {
    return { status: "error", message: "Solo las administradoras pueden hacer esto." }
  }
  if (typeof enabled !== "boolean") return { status: "error", message: "No entendimos el cambio." }

  const supabase = await createClient()
  const { error } = await supabase
    .from("site_texts")
    .upsert({ key: AUTO_EMAILS_KEY, content: { enabled }, updated_at: new Date().toISOString() })
  if (error) {
    console.error("[setAutoEmails]", error.code, error.message)
    return { status: "error", message: "No pudimos guardar el cambio. Volvé a intentar en unos minutos." }
  }

  refresh()
  return { status: "done", enabled }
}
