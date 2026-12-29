import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { GUEST_ONLY_ROUTES, PROTECTED_ROUTES, ROUTES } from "@/config/navigation"
import { isOpenInRegistrationOnly, REGISTRATION_ONLY } from "@/config/site-mode"
import { safeInternalPath } from "@/lib/site-url"

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  const path = request.nextUrl.pathname
  // Modo solo registro: lo que no está abierto lo ven solo las administradoras con sesión
  const lockedPath = REGISTRATION_ONLY && !isOpenInRegistrationOnly(path, request.nextUrl.searchParams.get("next"))

  // Sin credenciales configuradas (p. ej. en local recién clonado) no hay sesión que refrescar.
  if (!url || !key) {
    return lockedPath ? NextResponse.redirect(new URL(ROUTES.sumate, request.url)) : response
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        )
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
      },
    },
  })

  // Refresca el token de sesión si venció. No agregar lógica entre createServerClient y esta llamada.
  const { data } = await supabase.auth.getClaims()

  const redirectTo = (target: URL) => {
    // Formulario enviado antes de que cargue el JavaScript (p. ej. doble clic en el login): con el 307
    // por defecto el navegador lo reenvía a la página nueva, que no conoce esa acción y responde 409.
    // Con 303 la abre con GET. Los envíos con JavaScript llevan next-action y los resuelve Next.
    const isPlainFormPost = request.method === "POST" && !request.headers.has("next-action")
    const redirectResponse = NextResponse.redirect(target, isPlainFormPost ? 303 : 307)
    // Conserva las cookies de sesión que se hayan refrescado arriba
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie))
    return redirectResponse
  }

  if (lockedPath) {
    const isAdmin = data?.claims ? (await supabase.rpc("is_admin")).data === true : false
    if (!isAdmin) return redirectTo(new URL(ROUTES.sumate, request.url))
  }

  // Las acciones enviadas con JavaScript siguen a su página: cada una verifica la sesión y responde.
  // Redirigirlas las mandaría a otra página que no las conoce (p. ej. login con la sesión ya abierta
  // en otra pestaña).
  if (request.headers.has("next-action")) return response

  // Con sesión iniciada no tiene sentido ver el registro ni el login
  if (data?.claims && GUEST_ONLY_ROUTES.some((route) => path === route)) {
    const next = safeInternalPath(request.nextUrl.searchParams.get("next"), "/")
    return redirectTo(new URL(next, request.url))
  }

  // Páginas privadas: sin sesión, al login y de vuelta a donde iba
  if (!data?.claims && PROTECTED_ROUTES.some((route) => path === route || path.startsWith(`${route}/`))) {
    const login = new URL(ROUTES.login, request.url)
    // Con la consulta incluida (p. ej. ?pago=… al volver de Pay per TIC)
    login.searchParams.set("next", `${path}${request.nextUrl.search}`)
    return redirectTo(login)
  }

  return response
}
