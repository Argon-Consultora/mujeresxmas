"use server"

import { refresh } from "next/cache"
import { z } from "zod"

import { getAccountSummary } from "@/lib/account"
import { getAdminView, listMembers } from "@/lib/admin"
import { BULK_KIERO_MAX } from "@/config/kiero"
import { cancelKiero, subscribeToKiero } from "@/lib/kiero"
import { listKieroAccounts } from "@/lib/kiero-accounts"
import { createClient } from "@/lib/supabase/server"

export type KieroActionState = { status: "idle" | "done" } | { status: "error"; message: string }

const FAILED = "Kiero no respondió. Volvé a intentar en un rato."

async function save(
  userId: string,
  email: string,
  status: string,
  extra: { token?: string | null; expiresAt?: string | null; canceled?: boolean } = {}
) {
  const supabase = await createClient()
  const { error } = await supabase.rpc("save_kiero_account", {
    target: userId,
    account_email: email,
    account_status: status,
    token: extra.token ?? null,
    expires_at: extra.expiresAt ?? null,
    canceled: extra.canceled ?? false,
  })
  if (error) console.error("[save_kiero_account]", error.code, error.message)
  return !error
}

// La usuaria activa su tienda: solo con un plan pago activo (Crecer).
export async function activateMyKiero(): Promise<KieroActionState> {
  const summary = await getAccountSummary()
  if (!summary?.user.email) return { status: "error", message: "Iniciá sesión para activar Kiero." }
  if (!summary.membership || summary.membership.planPriceArs <= 0) {
    return { status: "error", message: "Kiero viene incluido en el plan Crecer." }
  }

  const result = await subscribeToKiero(summary.user.email)
  if (!result.ok) return { status: "error", message: FAILED }

  const { email, status, invitationToken, invitationExpiresAt } = result.data
  await save(summary.user.id, email, status, { token: invitationToken, expiresAt: invitationExpiresAt })
  refresh()
  return { status: "done" }
}

// Alta o baja manual desde el panel, para cualquier usuaria (p. ej. mientras no están los cobros).
export async function setMemberKiero(userId: string, active: boolean): Promise<KieroActionState> {
  if ((await getAdminView()) !== "admin") {
    return { status: "error", message: "Solo las administradoras pueden hacer esto." }
  }
  const member = (await listMembers())?.find((m) => m.id === userId)
  if (!member) return { status: "error", message: "No encontramos a esa persona." }

  if (active) {
    const result = await subscribeToKiero(member.email)
    if (!result.ok) return { status: "error", message: FAILED }
    const { email, status, invitationToken, invitationExpiresAt } = result.data
    await save(userId, email, status, { token: invitationToken, expiresAt: invitationExpiresAt })
  } else {
    const result = await cancelKiero(member.email)
    if (!result.ok) return { status: "error", message: FAILED }
    await save(userId, result.data.email, result.data.status, { canceled: true })
  }

  refresh()
  return { status: "done" }
}

// ─── Alta o baja de varias usuarias a la vez (panel de administración) ─────────────────────

export type BulkKieroResult =
  | { status: "done"; done: number; skipped: number; failed: string[] }
  | { status: "error"; message: string }

// Pedidos a Kiero en simultáneo: pocos, para no saturar su API
const BULK_CONCURRENCY = 3

const bulkSchema = z.object({
  userIds: z.array(z.string().uuid()).min(1).max(BULK_KIERO_MAX),
  active: z.boolean(),
})

// Da de alta (o de baja) en Kiero a cada usuaria elegida. Saltea a las que ya están en ese estado,
// así no se mandan invitaciones repetidas ni bajas de quien no tiene tienda. Si una falla, sigue
// con las demás y al final devuelve los correos que no se pudieron procesar.
export async function setMembersKiero(userIds: string[], active: boolean): Promise<BulkKieroResult> {
  if ((await getAdminView()) !== "admin") {
    return { status: "error", message: "Solo las administradoras pueden hacer esto." }
  }
  const parsed = bulkSchema.safeParse({ userIds: [...new Set(userIds)], active })
  if (!parsed.success) {
    return { status: "error", message: `Elegí entre 1 y ${BULK_KIERO_MAX} usuarios.` }
  }

  const [members, accounts] = await Promise.all([listMembers(), listKieroAccounts()])
  if (!members) return { status: "error", message: "No pudimos leer la lista de usuarios. Volvé a intentar." }
  const byId = new Map(members.map((m) => [m.id, m]))

  const queue = parsed.data.userIds.flatMap((id) => {
    const member = byId.get(id)
    return member ? [member] : []
  })
  let done = 0
  let skipped = parsed.data.userIds.length - queue.length
  const failed: string[] = []

  const processOne = async (member: (typeof queue)[number]) => {
    const account = accounts.get(member.id)
    const isActive = Boolean(account && !account.canceledAt)
    if (isActive === active) {
      skipped++
      return
    }
    if (active) {
      const result = await subscribeToKiero(member.email)
      if (!result.ok) return void failed.push(member.email)
      const { email, status, invitationToken, invitationExpiresAt } = result.data
      const saved = await save(member.id, email, status, { token: invitationToken, expiresAt: invitationExpiresAt })
      if (!saved) return void failed.push(member.email)
    } else {
      const result = await cancelKiero(member.email)
      if (!result.ok) return void failed.push(member.email)
      const saved = await save(member.id, result.data.email, result.data.status, { canceled: true })
      if (!saved) return void failed.push(member.email)
    }
    done++
  }

  // Unos pocos a la vez, en orden
  let next = 0
  const worker = async () => {
    while (next < queue.length) await processOne(queue[next++])
  }
  await Promise.all(Array.from({ length: Math.min(BULK_CONCURRENCY, queue.length) }, worker))

  refresh()
  return { status: "done", done, skipped, failed }
}
