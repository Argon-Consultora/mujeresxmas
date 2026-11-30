import { z } from "zod"

// API de Pay per TIC (https://documentos.paypertic.com/display/API). Cobra el primer mes de un plan
// con su formulario de pago, donde la persona también deja adherida la tarjeta para los débitos
// mensuales. Las credenciales van solo en el servidor (PAYPERTIC_*, ver .env.example).
//
// La API se usa con PAYPERTIC_MODE=test (cuenta de prueba, STARTING: solo acepta tarjetas de prueba)
// o PAYPERTIC_MODE=live (producción), siempre con las credenciales cargadas. Las URLs son las mismas.

const DEFAULT_AUTH_URL = "https://a.paypertic.com"
const DEFAULT_API_URL = "https://api.paypertic.com"
const TOKEN_PATH = "/auth/realms/entidades/protocol/openid-connect/token"
const TIMEOUT_MS = 15_000
// Margen para renovar el token antes de que venza
const TOKEN_MARGIN_MS = 60_000

const env = (name: string) => process.env[name]?.trim() || ""

export type PayperticMode = "test" | "live"

// "test" o "live" si está configurado, null si no se usa la API
export function payperticMode(): PayperticMode | null {
  const mode = env("PAYPERTIC_MODE")
  if (mode !== "test" && mode !== "live") return null
  return hasCredentials() ? mode : null
}

function hasCredentials() {
  return [
    "PAYPERTIC_COLLECTOR_ID",
    "PAYPERTIC_USERNAME",
    "PAYPERTIC_PASSWORD",
    "PAYPERTIC_CLIENT_ID",
    "PAYPERTIC_CLIENT_SECRET",
  ].every((name) => Boolean(env(name)))
}

const apiUrl = () => (env("PAYPERTIC_API_URL") || DEFAULT_API_URL).replace(/\/$/, "")

// Token en memoria: dura unos 35 minutos y se reutiliza mientras la función siga viva
let cachedToken: { value: string; expiresAt: number } | null = null

const tokenSchema = z.object({ access_token: z.string(), expires_in: z.number().optional() })

async function getToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt - TOKEN_MARGIN_MS > Date.now()) return cachedToken.value
  const authUrl = (env("PAYPERTIC_AUTH_URL") || DEFAULT_AUTH_URL).replace(/\/$/, "")
  try {
    const response = await fetch(`${authUrl}${TOKEN_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        username: env("PAYPERTIC_USERNAME"),
        password: env("PAYPERTIC_PASSWORD"),
        grant_type: "password",
        client_id: env("PAYPERTIC_CLIENT_ID"),
        client_secret: env("PAYPERTIC_CLIENT_SECRET"),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const parsed = tokenSchema.safeParse(await response.json().catch(() => null))
    if (!response.ok || !parsed.success) {
      console.error("[paypertic] token", response.status)
      return null
    }
    cachedToken = {
      value: parsed.data.access_token,
      expiresAt: Date.now() + (parsed.data.expires_in ?? 300) * 1000,
    }
    return cachedToken.value
  } catch (error) {
    console.error("[paypertic] token", error instanceof Error ? error.message : error)
    return null
  }
}

async function request(method: "GET" | "POST", path: string, body?: unknown): Promise<unknown | null> {
  const token = await getToken()
  if (!token) return null
  try {
    const response = await fetch(`${apiUrl()}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "Cache-Control": "no-cache",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) {
      console.error("[paypertic]", method, path, response.status, (await response.text()).slice(0, 500))
      return null
    }
    // Algunas respuestas (p. ej. cancelar) pueden venir sin cuerpo
    const text = await response.text()
    return text ? JSON.parse(text) : {}
  } catch (error) {
    console.error("[paypertic]", method, path, error instanceof Error ? error.message : error)
    return null
  }
}

// Pago tal como lo devuelve la API (solo los campos que usa el sitio)
const paymentSchema = z.object({
  id: z.string(),
  external_transaction_id: z.coerce.string(),
  status: z.string(),
  status_detail: z.string().nullish(),
  form_url: z.string().nullish(),
  final_amount: z.number().nullish(),
  paid_date: z.string().nullish(),
  metadata: z
    .object({
      subscription_request: z
        .array(z.object({ subscription_id: z.string().nullish(), status_code: z.number().nullish() }))
        .nullish(),
    })
    .passthrough()
    .nullish(),
  by_subscription: z.string().nullish(),
})

export type PayperticPayment = z.infer<typeof paymentSchema>

// Adhesión que dejó la persona al pagar (para cobrarle los meses siguientes)
export function subscriptionIdOf(payment: PayperticPayment) {
  return (
    payment.metadata?.subscription_request?.find((item) => item.subscription_id)?.subscription_id ??
    payment.by_subscription ??
    null
  )
}

// Fecha en el formato de la API: 2026-12-01T09:00:00-0300 (hora de Argentina)
function apiDate(date: Date) {
  const local = new Date(date.getTime() - 3 * 60 * 60 * 1000)
  return `${local.toISOString().slice(0, 19)}-0300`
}

const PAYMENT_DAYS = 3

export type NewPayment = {
  externalTransactionId: string
  amount: number
  conceptId: string
  description: string
  payer: { name: string; email: string; reference: string }
  returnUrl: string
  backUrl: string
  notificationUrl: string
}

// Crea el pago y devuelve el link al formulario de Pay per TIC (pago online y adhesión al débito).
export async function createPayment(input: NewPayment): Promise<PayperticPayment | null> {
  const dueDate = new Date(Date.now() + PAYMENT_DAYS * 24 * 60 * 60 * 1000)
  const data = await request("POST", "/pagos", {
    collector_id: env("PAYPERTIC_COLLECTOR_ID"),
    currency_id: "ARS",
    external_transaction_id: input.externalTransactionId,
    due_date: apiDate(dueDate),
    last_due_date: apiDate(dueDate),
    return_url: input.returnUrl,
    back_url: input.backUrl,
    notification_url: input.notificationUrl,
    details: [
      {
        external_reference: input.externalTransactionId,
        concept_id: input.conceptId,
        concept_description: input.description,
        amount: input.amount,
      },
    ],
    payer: { name: input.payer.name, email: input.payer.email, external_reference: input.payer.reference },
  })
  const parsed = paymentSchema.safeParse(data)
  if (!parsed.success) {
    if (data) console.error("[paypertic] respuesta inesperada al crear el pago", parsed.error.message)
    return null
  }
  return parsed.data
}

// Consulta un pago por su id de Pay per TIC. Es la fuente de verdad: los avisos que llegan al
// sitio no vienen firmados, así que el estado siempre se confirma acá.
export async function getPayment(paymentId: string): Promise<PayperticPayment | null> {
  const direct = paymentSchema.safeParse(await request("GET", `/pagos/${encodeURIComponent(paymentId)}`))
  if (direct.success) return direct.data

  // Si no existe la consulta directa, la búsqueda con filtros (collector_id + id)
  const params = new URLSearchParams({
    "filters[0][field]": "collector_id",
    "filters[0][operation]": "EQUAL",
    "filters[0][value]": env("PAYPERTIC_COLLECTOR_ID"),
    "filters[1][field]": "id",
    "filters[1][operation]": "EQUAL",
    "filters[1][value]": paymentId,
  })
  const data = await request("GET", `/pagos?${params}`)
  const list = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? Object.values(data).find((value) => Array.isArray(value))
      : null
  const parsed = paymentSchema.safeParse(Array.isArray(list) ? list[0] : null)
  return parsed.success ? parsed.data : null
}

export type SubscriptionCharge = {
  externalTransactionId: string
  amount: number
  conceptId: string
  description: string
  // Fecha en la que se debita (el vencimiento del mes que se paga)
  dueDate: Date
  notificationUrl: string
}

// Débito mensual sobre la adhesión que dejó la persona al pagar el primer mes. Pay per TIC lo procesa
// cerca del vencimiento y avisa la aprobación o el rechazo.
export async function chargeSubscription(
  subscriptionId: string,
  input: SubscriptionCharge
): Promise<PayperticPayment | null> {
  const data = await request("POST", `/suscripciones/adhesion/${encodeURIComponent(subscriptionId)}/pago`, {
    currency_id: "ARS",
    external_transaction_id: input.externalTransactionId,
    due_date: apiDate(input.dueDate),
    notification_url: input.notificationUrl,
    details: [
      {
        external_reference: input.externalTransactionId,
        concept_id: input.conceptId,
        concept_description: input.description,
        amount: input.amount,
      },
    ],
  })
  const parsed = paymentSchema.safeParse(data)
  if (!parsed.success) {
    if (data) console.error("[paypertic] respuesta inesperada al debitar la adhesión", parsed.error.message)
    return null
  }
  return parsed.data
}

// Cancela la adhesión: no se le vuelve a debitar nada.
export async function cancelSubscription(subscriptionId: string, reason: string): Promise<boolean> {
  const data = await request("POST", `/suscripciones/cancelar/${encodeURIComponent(subscriptionId)}`, {
    status_detail: reason,
  })
  return data !== null
}
