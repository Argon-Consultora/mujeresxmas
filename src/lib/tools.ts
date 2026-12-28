// Cálculos de las herramientas para emprender. Se hacen en el navegador: no se guarda ni se manda nada.
// Son los mismos de las herramientas que armó la clienta.

const MAX_AMOUNT = 1e12

// Lee un número escrito a la argentina: "12.000", "12.000,50", "12000,5" o "12000.50".
// Vacío vale 0; si no se entiende, NaN.
export function parseAmount(value: string): number {
  let text = value.trim().replace(/[\s\u00a0]/g, "")
  if (!text) return 0
  if (text.includes(",")) {
    if (!/^[-+]?(?:\d+|\d{1,3}(?:\.\d{3})+),\d{1,2}$/.test(text)) return NaN
    text = text.replaceAll(".", "").replace(",", ".")
  } else if (/^[-+]?\d{1,3}(?:\.\d{3})+$/.test(text)) {
    text = text.replaceAll(".", "")
  } else if (!/^[-+]?\d+(?:\.\d{1,2})?$/.test(text)) {
    return NaN
  }
  const amount = Number(text)
  return Math.abs(amount) <= MAX_AMOUNT ? amount : NaN
}

const roundCents = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100

// ─── Presupuesto ───────────────────────────────────────────────────────────────────────

export type QuoteLine = { detail: string; quantity: number; price: number }

export function calculateQuote(items: QuoteLine[], discountPercent: number, taxPercent: number) {
  const lines = items.map((item) => roundCents(item.quantity * item.price))
  const subtotal = roundCents(lines.reduce((total, line) => total + line, 0))
  const discount = roundCents((subtotal * discountPercent) / 100)
  const tax = roundCents(((subtotal - discount) * taxPercent) / 100)
  return { lines, subtotal, discount, tax, total: roundCents(subtotal - discount + tax) }
}

// ─── Ganancia por venta ────────────────────────────────────────────────────────────────

export type SaleInput = {
  price: number
  cost: number
  extraCosts: number
  feePercent: number
  discountPercent: number
  // null: no se pidió un margen objetivo
  targetPercent: number | null
}

export function calculateSale({ price, cost, extraCosts, feePercent, discountPercent, targetPercent }: SaleInput) {
  const feeRate = feePercent / 100
  const resultFor = (salePrice: number) => {
    const fee = roundCents(salePrice * feeRate)
    const left = roundCents(salePrice - cost - extraCosts - fee)
    return { price: salePrice, fee, left, margin: salePrice ? (100 * left) / salePrice : 0 }
  }
  const base = resultFor(price)
  const discounted = resultFor(roundCents(price * (1 - discountPercent / 100)))
  const remaining = targetPercent === null ? 0 : 1 - feeRate - targetPercent / 100
  return {
    base,
    discounted,
    // Cuántas veces hay que vender para que, con el descuento, quede lo mismo en total
    volume: discountPercent > 0 && base.left > 0 && discounted.left > 0 ? base.left / discounted.left : null,
    // Precio mínimo para llegar al margen objetivo, redondeado para arriba
    minimumPrice: remaining > 0 ? Math.ceil(((cost + extraCosts) / remaining - 1e-9) * 100) / 100 : null,
  }
}

// ─── Formato ───────────────────────────────────────────────────────────────────────────

export type Currency = "ARS" | "USD"

// "ARS 12.000,00": en un presupuesto conviene que la moneda se lea sin dudas
export const formatWithCode = (amount: number, currency: Currency) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency, currencyDisplay: "code" }).format(amount)

// "$ 12.000,00"
export const formatPesos = (amount: number) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(amount)

export const formatNumber = (amount: number) =>
  new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(amount)

export const formatPercent = (amount: number) => `${formatNumber(amount)}%`
