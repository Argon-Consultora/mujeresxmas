import { runMonthlyBilling } from "@/lib/billing"

// Tarea diaria de Vercel (vercel.json → crons): pide los débitos mensuales y baja a Inicio los planes
// cancelados o impagos. Vercel la llama con "Authorization: Bearer <CRON_SECRET>".
export const maxDuration = 60

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 })
  }
  const report = await runMonthlyBilling()
  return Response.json({ ok: true, report })
}
