import { z } from "zod"

import { createAdminClient } from "@/lib/supabase/admin"

// Ajustes del sitio que las administradoras cambian desde el panel. Se guardan en la tabla
// site_texts (una fila por ajuste), así no hace falta otra tabla. Si la fila no existe o no se puede
// leer, se usa el valor de siempre: el sitio funciona igual que antes de tener el ajuste.

// Correos automáticos: agradecimiento de /sumate, bienvenida al confirmar la cuenta y avisos al
// equipo. No incluye los correos de Supabase (confirmar cuenta, contraseña nueva), que hacen falta
// para entrar, ni los correos masivos, que se mandan a mano.
export const AUTO_EMAILS_KEY = "correos_automaticos"

const autoEmailsSchema = z.object({ enabled: z.boolean() })

// Se lee con la clave del servidor: funciona igual en acciones, rutas y tareas después de responder.
export async function getAutoEmailsEnabled(): Promise<boolean> {
  const supabase = createAdminClient()
  if (!supabase) return true
  const { data, error } = await supabase.from("site_texts").select("content").eq("key", AUTO_EMAILS_KEY).maybeSingle()
  if (error) {
    console.error("[getAutoEmailsEnabled]", error.code, error.message)
    return true
  }
  const parsed = autoEmailsSchema.safeParse(data?.content)
  return parsed.success ? parsed.data.enabled : true
}
