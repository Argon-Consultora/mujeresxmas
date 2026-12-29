import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation"

const OFFLINE = "Parece que no tenés conexión. Revisá tu internet y volvé a intentar."
const OUTDATED = "Actualizamos el sitio mientras tenías esta página abierta. Recargala y volvé a intentar."
const FAILED = "No pudimos completar el envío. Volvé a intentar en unos segundos."

// Para lo que no se puede repetir sin consecuencias (correos masivos, notificaciones)
export const MAYBE_SENT = "Se cortó la comunicación y no sabemos si llegó a salir. Confirmalo antes de volver a enviar."

// Ejecuta una acción del servidor desde el navegador. Si no se pudo completar (sin internet, el
// servidor no responde o la pestaña quedó abierta de una versión anterior del sitio), devuelve lo que
// arme `onFail` en lugar de cortar la página con un error. Los redireccionamientos siguen su curso.
export async function tryAction<Result>(
  run: () => Promise<Result>,
  onFail: (message: string) => NoInfer<Result>,
  failedMessage = FAILED
): Promise<Result> {
  try {
    return await run()
  } catch (error) {
    unstable_rethrow(error)
    console.error("[tryAction]", error)
    if (unstable_isUnrecognizedActionError(error)) return onFail(OUTDATED)
    return onFail(navigator.onLine ? failedMessage : OFFLINE)
  }
}
