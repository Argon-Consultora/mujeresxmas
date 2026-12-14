import type { MetadataRoute } from "next"

import { ROUTES } from "@/config/navigation"
import { REGISTRATION_ONLY } from "@/config/site-mode"
import { SITE_URL } from "@/config/site-url"
import { LEGAL_LINKS } from "@/content/legales"

// Lo privado (panel, cuenta, API y links de los correos) no se indexa
const PRIVATE = [ROUTES.admin, ROUTES.miCuenta, "/api/", "/auth/", ROUTES.baja]

export default function robots(): MetadataRoute.Robots {
  return {
    // En modo solo registro, los buscadores solo indexan la página de registro y las legales
    rules: REGISTRATION_ONLY
      ? { userAgent: "*", allow: [ROUTES.sumate, ...LEGAL_LINKS.map((link) => link.href)], disallow: "/" }
      : { userAgent: "*", allow: "/", disallow: PRIVATE },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
