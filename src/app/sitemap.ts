import type { MetadataRoute } from "next"

import { ROUTES } from "@/config/navigation"
import { REGISTRATION_ONLY } from "@/config/site-mode"
import { SITE_URL } from "@/config/site-url"
import { LEGAL_LINKS } from "@/content/legales"
import { listPostsForSitemap } from "@/lib/blog"

type Entry = MetadataRoute.Sitemap[number]

const page = (path: string, priority: number, changeFrequency: Entry["changeFrequency"] = "monthly"): Entry => ({
  url: `${SITE_URL}${path}`,
  priority,
  changeFrequency,
})

// Páginas públicas, legales y publicaciones del blog, para los buscadores.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const legal = LEGAL_LINKS.map((link) => ({ ...page(link.href, 0.2, "yearly"), lastModified: link.updated }))
  // En modo solo registro, las únicas páginas públicas son la de registro y las legales
  if (REGISTRATION_ONLY) return [page(ROUTES.sumate, 1), ...legal]
  const posts = await listPostsForSitemap()
  return [
    page("/", 1, "weekly"),
    page(ROUTES.membresia, 0.9),
    page(ROUTES.kiero, 0.9),
    page(ROUTES.pilares, 0.8),
    page(ROUTES.desarrollo, 0.8),
    page(ROUTES.bienestar, 0.8),
    page(ROUTES.conexion, 0.8),
    page(ROUTES.empresas, 0.7),
    page(ROUTES.sumate, 0.7),
    page(ROUTES.blog, 0.7, "weekly"),
    ...posts.map((post) => ({
      url: `${SITE_URL}${ROUTES.blog}/${post.slug}`,
      lastModified: post.updatedAt,
      priority: 0.6,
      changeFrequency: "monthly" as const,
    })),
    ...legal,
  ]
}
