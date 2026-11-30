import { createClient } from "@supabase/supabase-js"

// Cliente con la clave secreta (SUPABASE_SECRET_KEY): saltea las políticas de RLS. Solo para el
// servidor y solo donde no hay una sesión que use (p. ej. el aviso de pago de Pay per TIC).
// Nunca importarlo desde un componente de cliente.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
