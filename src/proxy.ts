import { NextResponse, type NextRequest } from "next/server"

import { ROUTES } from "@/config/navigation"
import { updateSession } from "@/lib/supabase/proxy"

// Páginas a las que vuelve la persona desde el formulario de Pay per TIC (return_url y back_url)
const PAYMENT_RETURN_PATHS: string[] = [ROUTES.membresiaPago, ROUTES.membresia]

export async function proxy(request: NextRequest) {
  // Pay per TIC vuelve al sitio con un POST desde su dominio. En ese POST el navegador no manda la
  // sesión (cookies SameSite=Lax) y las páginas no aceptan POST: se convierte en una visita común
  // (303 → GET), que sí lleva la sesión. Las acciones del servidor llevan el encabezado Next-Action.
  if (
    request.method === "POST" &&
    !request.headers.has("next-action") &&
    PAYMENT_RETURN_PATHS.includes(request.nextUrl.pathname)
  ) {
    return NextResponse.redirect(request.nextUrl, 303)
  }
  return updateSession(request)
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|opengraph-image|.*\.(?:svg|png|jpg|jpeg|gif|webp|avif|pdf)$).*)",
  ],
}
