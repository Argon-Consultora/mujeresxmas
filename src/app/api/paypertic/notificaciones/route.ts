import { after } from "next/server"
import { z } from "zod"

import { confirmPayment } from "@/lib/payments"

// Avisos de Pay per TIC (notification_url de cada pago). No vienen firmados: del aviso solo se toman
// los identificadores y el estado se confirma consultando la API antes de activar nada.
const noticeSchema = z.object({
  id: z.string().min(1).max(100),
  external_transaction_id: z.coerce.string().max(100).optional(),
})

export async function POST(request: Request) {
  const notice = noticeSchema.safeParse(await request.json().catch(() => null))
  if (!notice.success) return Response.json({ ok: false }, { status: 400 })

  const { id, external_transaction_id } = notice.data
  // Se responde enseguida y se confirma después, para que Pay per TIC no reintente por demora
  after(async () => {
    const result = external_transaction_id?.startsWith("mx-")
      ? await confirmPayment({ externalTransactionId: external_transaction_id })
      : await confirmPayment({ providerPaymentId: id })
    if (!result) console.error("[paypertic] aviso de un pago que no está registrado:", id)
  })
  return Response.json({ ok: true })
}
