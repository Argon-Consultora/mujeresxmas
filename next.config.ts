import type { NextConfig } from "next"

import { LEGACY_REDIRECTS } from "./src/config/legacy-redirects"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

// En Railway, si no se cargó NEXT_PUBLIC_SITE_URL, se usa el dominio público del servicio. Va en `env`
// para que también lo vean las partes del sitio que corren en el navegador (ver src/config/site-url.ts).
const railwayDomain = process.env.RAILWAY_PUBLIC_DOMAIN
const railwaySiteUrl = !process.env.NEXT_PUBLIC_SITE_URL && railwayDomain ? `https://${railwayDomain}` : null

const nextConfig: NextConfig = {
  env: railwaySiteUrl ? { NEXT_PUBLIC_SITE_URL: railwaySiteUrl } : undefined,
  images: {
    // Todas las fotos del sitio se sirven con esta calidad (la predeterminada, 75, se notaba comprimida)
    qualities: [90],
    // Imágenes públicas de Supabase Storage (blog): el host sale de la variable de entorno
    remotePatterns: supabaseUrl
      ? [
          {
            protocol: "https",
            hostname: new URL(supabaseUrl).hostname,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
  // Los pilares pasaron a ser subpáginas de /pilares. La dirección vieja de Kiero lleva a /kiero, para que no se rompan links ya compartidos
  async redirects() {
    return [
      ...["desarrollo", "bienestar", "conexion"].map((slug) => ({
        source: `/${slug}`,
        destination: `/pilares/${slug}`,
        permanent: true,
      })),
      { source: "/quiero/:path*", destination: "/kiero/:path*", permanent: true },
      // Planes pasó a llamarse Membresía
      { source: "/planes", destination: "/membresia", permanent: true },
      // El perfil se unió a Mi cuenta (se edita desde ahí, en una ventana)
      { source: "/mi-cuenta/perfil", destination: "/mi-cuenta", permanent: false },
      // Direcciones del sitio anterior (WordPress), para no perder el posicionamiento al pasar el dominio
      ...LEGACY_REDIRECTS,
    ]
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
