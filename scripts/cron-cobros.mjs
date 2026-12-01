// Tarea diaria de cobros para hostings sin cron propio (Railway: ver railway.cron.json y docs/RAILWAY.md).
// Llama a /api/cron/cobros del sitio con el CRON_SECRET, igual que el cron de Vercel, y termina.
// Variables: SITE_URL (dirección del sitio, p. ej. https://mujeresxmas.com) y CRON_SECRET (la misma
// que tiene el sitio). Se corre con `npm run cron:cobros`.

const siteUrl = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "")
const secret = process.env.CRON_SECRET?.trim()

if (!siteUrl || !secret) {
  console.error("[cron-cobros] Faltan SITE_URL o CRON_SECRET")
  process.exit(1)
}

try {
  const response = await fetch(`${siteUrl}/api/cron/cobros`, {
    headers: { authorization: `Bearer ${secret}` },
    signal: AbortSignal.timeout(90_000),
  })
  const body = await response.text()
  if (!response.ok) {
    console.error(`[cron-cobros] El sitio respondió ${response.status}: ${body.slice(0, 300)}`)
    process.exit(1)
  }
  console.log(`[cron-cobros] Listo: ${body.slice(0, 1000)}`)
} catch (error) {
  console.error("[cron-cobros] No se pudo llamar al sitio:", error instanceof Error ? error.message : error)
  process.exit(1)
}
