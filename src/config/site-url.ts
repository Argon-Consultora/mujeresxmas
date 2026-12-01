// Dirección pública del sitio, sin barra final. Se usa para links absolutos: imagen al compartir,
// sitemap, robots y los avisos de Pay per TIC de los débitos mensuales (que no salen de una visita).
// 1. NEXT_PUBLIC_SITE_URL, si está cargada (local o para forzar una dirección). En Railway, si falta,
//    next.config.ts la completa con el dominio público del servicio.
// 2. En Vercel, el dominio de producción del proyecto: Vercel lo carga solo, así que al conectar el
//    dominio real el sitio lo toma sin tocar nada.
// 3. Si no, localhost.
const vercelProduction = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelProduction ? `https://${vercelProduction}` : "") ||
  "http://localhost:3000"
).replace(/\/$/, "")
