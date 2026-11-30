// Prueba controlada de las credenciales de Pay per TIC (lee las variables PAYPERTIC_* de .env.local).
//
//   npm run paypertic:prueba
//     Solo revisa la configuración. No se conecta con Pay per TIC.
//
//   npm run paypertic:prueba -- --confirmar
//     Pide el token de acceso (autenticación) y muestra si funcionó y cuánto dura. No crea pagos ni
//     cobra nada, y no muestra el token.

const DEFAULT_AUTH_URL = "https://a.paypertic.com"
const TOKEN_PATH = "/auth/realms/entidades/protocol/openid-connect/token"
const TIMEOUT_MS = 15_000

const confirmed = process.argv.slice(2).includes("--confirmar")

const env = (name) => process.env[name]?.trim() || ""
const config = {
  collectorId: env("PAYPERTIC_COLLECTOR_ID"),
  username: env("PAYPERTIC_USERNAME"),
  password: env("PAYPERTIC_PASSWORD"),
  clientId: env("PAYPERTIC_CLIENT_ID"),
  clientSecret: env("PAYPERTIC_CLIENT_SECRET"),
}
const authUrl = (env("PAYPERTIC_AUTH_URL") || DEFAULT_AUTH_URL).replace(/\/$/, "")

const loaded = (value) => (value ? `sí (${value.length} caracteres)` : "no")
console.log("Pay per TIC: revisión de la configuración")
console.log(`  URL de autenticación: ${authUrl}`)
console.log(`  Collector ID:         ${config.collectorId || "no"}`)
console.log(`  Usuario:              ${loaded(config.username)}`)
console.log(`  Contraseña:           ${loaded(config.password)}`)
console.log(`  Client ID:            ${loaded(config.clientId)}`)
console.log(`  Client secret:        ${loaded(config.clientSecret)}`)
console.log(`  PAYPERTIC_MODE:       ${env("PAYPERTIC_MODE") || "(vacío: el sitio simula los cobros)"}`)

const missing = Object.entries(config)
  .filter(([, value]) => !value)
  .map(([key]) => key)
if (missing.length) {
  console.log(`\nFaltan datos en .env.local: ${missing.join(", ")}`)
  process.exit(1)
}

if (!confirmed) {
  console.log("\nNo se llamó a Pay per TIC. Para pedir el token (sin crear pagos):")
  console.log("  npm run paypertic:prueba -- --confirmar")
  process.exit(0)
}

console.log("\nPidiendo el token de acceso…")
const started = Date.now()
try {
  const response = await fetch(`${authUrl}${TOKEN_PATH}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      username: config.username,
      password: config.password,
      grant_type: "password",
      client_id: config.clientId,
      client_secret: config.clientSecret,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const text = await response.text()
  let body
  try {
    body = JSON.parse(text)
  } catch {
    body = null
  }
  console.log(`  ${response.status} en ${Date.now() - started} ms`)

  if (response.ok && body?.access_token) {
    console.log("  Token recibido (no se muestra).")
    console.log(`  Tipo: ${body.token_type ?? "?"}`)
    console.log(`  Dura: ${body.expires_in ?? "?"} segundos`)
    if (body.refresh_expires_in) console.log(`  Renovable durante: ${body.refresh_expires_in} segundos`)
    console.log("\nListo: las credenciales funcionan.")
    process.exitCode = 0
  } else {
    // Sin datos sensibles: el error de autenticación solo trae el código y la descripción
    console.log(`  Error: ${body?.error ?? "?"}${body?.error_description ? ` (${body.error_description})` : ""}`)
    if (!body) console.log(`  Respuesta: ${text.slice(0, 300)}`)
    console.log("\nNo funcionó: revisá las credenciales en .env.local.")
    process.exitCode = 1
  }
} catch (error) {
  console.log(`  Sin respuesta: ${error instanceof Error ? error.message : error}`)
  process.exitCode = 1
}
