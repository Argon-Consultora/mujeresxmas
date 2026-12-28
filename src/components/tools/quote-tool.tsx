"use client"

import { useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"

import { LogoShort } from "@/components/brand/logo"
import { SelectField } from "@/components/forms/select-field"
import { TextAreaField } from "@/components/forms/text-area-field"
import { TextField } from "@/components/forms/text-field"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { pillLinkVariants } from "@/components/pill-link"
import { useToast } from "@/components/toast/toaster"
import { FieldHint, FormPanel, FormSection, ResultColumn } from "@/components/tools/tool-ui"
import { cn } from "@/lib/utils"
import { calculateQuote, type Currency, formatPercent, formatWithCode, parseAmount } from "@/lib/tools"

type Item = { id: number; detail: string; quantity: string; price: string }

const newItem = (id: number): Item => ({ id, detail: "", quantity: "1", price: "" })
const isUntouched = (item: Item) => !item.detail.trim() && !item.price.trim() && item.quantity === "1"

const DETAILS = { brand: "", client: "", number: "", validUntil: "", discount: "0", tax: "0", terms: "" }

// La fecha de hoy en Argentina ("2027-01-15") se lee recién en el navegador: la página se arma antes,
// en el servidor, y ahí no hay un "hoy"
const noSubscription = () => () => {}
const readToday = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date())
const useToday = () => useSyncExternalStore(noSubscription, readToday, () => "")

const showDate = (date: string) => date.split("-").reverse().join("/")

const isPercent = (value: number) => value >= 0 && value <= 100

type QuoteDocument = {
  number: string
  brand: string
  client: string
  date: string
  validUntil: string
  lines: { detail: string; breakdown: string; value: string }[]
  totals: { label: string; value: string }[]
  total: string
  terms: string
}

const CREDIT = "Herramienta gratuita de Mujeres x Más"

// El mismo presupuesto en texto, para pegar en WhatsApp o en un correo
const toText = (doc: QuoteDocument) =>
  [
    `Presupuesto${doc.number && ` N.º ${doc.number}`}`,
    ...(doc.brand ? [`De: ${doc.brand}`] : []),
    ...(doc.client ? [`Para: ${doc.client}`] : []),
    ...(doc.date ? [`Fecha: ${doc.date}`] : []),
    ...(doc.validUntil ? [`Válido hasta: ${doc.validUntil}`] : []),
    "",
    ...doc.lines.map(({ detail, breakdown, value }) => `${detail} · ${breakdown} = ${value}`),
    ...doc.totals.map(({ label, value }) => `${label}: ${value}`),
    `Total: ${doc.total}`,
    ...(doc.terms ? ["", `Condiciones: ${doc.terms}`] : []),
    "",
    CREDIT,
  ].join("\n")

// El presupuesto como una hoja. Se dibuja siempre, también sin datos: lo que falta va en gris y se
// completa a medida que se escribe.
function QuoteSheet({ doc, className }: { doc: QuoteDocument; className?: string }) {
  const dates = [
    { label: "Fecha", value: doc.date },
    { label: "Válido hasta", value: doc.validUntil },
  ].filter(({ value }) => value)

  return (
    <div className={cn("overflow-hidden bg-background text-foreground [print-color-adjust:exact]", className)}>
      <div className="flex h-2.5">
        <span className="flex-[4] bg-brand-green" />
        <span className="flex-[2] bg-brand-soft" />
        <span className="flex-1 bg-brand" />
      </div>
      <div className="p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <p
            className={cn(
              "min-w-0 font-heading text-2xl leading-tight font-semibold tracking-[-0.01em] [overflow-wrap:anywhere] sm:text-3xl",
              !doc.brand && "text-foreground/25 print:hidden"
            )}
          >
            {doc.brand || "Tu marca"}
          </p>
          <p className="pt-1 text-sm font-medium text-brand-green-strong sm:pt-2 sm:text-base">
            Presupuesto{doc.number && ` N.º ${doc.number}`}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap justify-between gap-x-8 gap-y-4 text-[15px]">
          <div className={cn("min-w-0", !doc.client && "text-foreground/25 print:hidden")}>
            <p className={cn("text-sm", doc.client && "text-muted-foreground")}>Para</p>
            <p className="font-medium [overflow-wrap:anywhere]">{doc.client || "Tu clienta"}</p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            {dates.map(({ label, value }) => (
              <div key={label}>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="font-medium tabular-nums">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <ul className="mt-7 border-t border-border">
          {doc.lines.length === 0 && (
            <li className="flex justify-between gap-4 border-b border-border py-3.5 text-foreground/25">
              <span>Lo que vas a entregar</span>
              <span>0,00</span>
            </li>
          )}
          {doc.lines.map(({ detail, breakdown, value }, index) => (
            <li
              key={index}
              className="flex flex-wrap items-center justify-between gap-x-4 border-b border-border py-3.5 [break-inside:avoid]"
            >
              <span className="min-w-0">
                <span className="block font-medium [overflow-wrap:anywhere]">{detail}</span>
                <span className="block text-sm text-muted-foreground tabular-nums">{breakdown}</span>
              </span>
              <span className="ml-auto font-medium tabular-nums">{value}</span>
            </li>
          ))}
        </ul>

        {doc.lines.length > 0 && (
          <dl className="mt-3 text-[15px]">
            {doc.totals.map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 py-1.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 rounded-lg bg-brand-green/18 px-4 py-3.5 font-heading font-semibold sm:px-5 sm:py-4">
          <span className="text-lg">Total</span>
          <span className="ml-auto text-2xl tabular-nums sm:text-3xl">{doc.total}</span>
        </div>

        {doc.terms && (
          <div className="mt-6 text-[15px]">
            <p className="text-sm text-muted-foreground">Condiciones</p>
            <p className="mt-1 leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line">{doc.terms}</p>
          </div>
        )}
        <div className="mt-8 flex items-center gap-3 text-sm text-muted-foreground">
          <LogoShort className="h-5 w-auto text-foreground" />
          {CREDIT}
        </div>
      </div>
    </div>
  )
}

export function QuoteTool() {
  const { toast } = useToast()
  const today = useToday()
  const [details, setDetails] = useState(DETAILS)
  const [pickedDate, setPickedDate] = useState<string | null>(null)
  const [currency, setCurrency] = useState<Currency>("ARS")
  const [items, setItems] = useState<Item[]>([newItem(1)])
  // Si el navegador no deja copiar, se muestra el texto para copiarlo a mano
  const [manualCopy, setManualCopy] = useState(false)

  const date = pickedDate ?? today
  const money = (amount: number) => formatWithCode(amount, currency)

  const setDetail = (field: keyof typeof DETAILS, value: string) =>
    setDetails((current) => ({ ...current, [field]: value }))
  const updateItem = (id: number, change: Partial<Item>) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...change } : item)))
  const addItem = () => setItems((current) => [...current, newItem(Math.max(...current.map(({ id }) => id)) + 1)])
  const removeItem = (id: number) =>
    setItems((current) => (current.length > 1 ? current.filter((item) => item.id !== id) : [newItem(id + 1)]))

  // ── Validación ──
  const rows = items
    .filter((item) => !isUntouched(item))
    .map((item) => {
      const quantity = parseAmount(item.quantity)
      const price = parseAmount(item.price)
      return {
        id: item.id,
        detail: item.detail.trim(),
        quantity,
        price,
        quantityError: !item.quantity.trim() || !(quantity > 0) ? "Revisá la cantidad." : undefined,
        priceError: item.price.trim() && !(price >= 0) ? "Revisá el precio." : undefined,
        complete: Boolean(item.detail.trim() && item.price.trim() && price >= 0 && quantity > 0),
      }
    })
  const discount = parseAmount(details.discount)
  const tax = parseAmount(details.tax)
  const percentError = (value: number) => (isPercent(value) ? undefined : "Tiene que estar entre 0 y 100.")
  const dateError =
    details.validUntil && date && details.validUntil < date
      ? "No puede terminar antes de la fecha del presupuesto."
      : undefined
  const ready =
    rows.length > 0 && rows.every(({ complete }) => complete) && isPercent(discount) && isPercent(tax) && !dateError

  // ── Documento ──
  // La vista previa muestra los ítems que ya están completos; recién con todo bien se puede compartir
  const buildDocument = (): QuoteDocument => {
    const shown = rows.filter(({ complete }) => complete)
    const discountShown = isPercent(discount) ? discount : 0
    const taxShown = isPercent(tax) ? tax : 0
    const totals = calculateQuote(shown, discountShown, taxShown)
    return {
      number: details.number.trim(),
      brand: details.brand.trim(),
      client: details.client.trim(),
      date: showDate(date),
      validUntil: showDate(details.validUntil),
      lines: shown.map((row, index) => ({
        detail: row.detail,
        breakdown: `${row.quantity.toLocaleString("es-AR")} × ${money(row.price)}`,
        value: money(totals.lines[index]),
      })),
      totals: [
        { label: "Subtotal", value: money(totals.subtotal) },
        ...(discountShown
          ? [{ label: `Descuento (${formatPercent(discountShown)})`, value: `−${money(totals.discount)}` }]
          : []),
        ...(taxShown ? [{ label: `Impuesto (${formatPercent(taxShown)})`, value: money(totals.tax) }] : []),
      ],
      total: money(totals.total),
      terms: details.terms.trim(),
    }
  }
  const doc = buildDocument()

  async function copy() {
    if (!ready) return
    try {
      await navigator.clipboard.writeText(toText(doc))
      setManualCopy(false)
      toast({ tone: "success", title: "Copiado", message: "Ya lo podés pegar en WhatsApp o en un correo." })
    } catch {
      setManualCopy(true)
    }
  }

  const field = (name: keyof typeof DETAILS) => ({
    value: details[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setDetail(name, event.target.value),
    autoComplete: "off",
    maxLength: 100,
  })

  return (
    <>
      <FormPanel>
        <FormSection icon="user" tone="green" title="Tu propuesta">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Tu marca o nombre" {...field("brand")} />
            <TextField label="Cliente/a" {...field("client")} />
            <TextField label="N.º de presupuesto (opcional)" {...field("number")} />
            <SelectField
              label="Moneda"
              value={currency}
              onChange={(event) => setCurrency(event.target.value === "USD" ? "USD" : "ARS")}
            >
              <option value="ARS">ARS · Pesos argentinos</option>
              <option value="USD">USD · Dólares</option>
            </SelectField>
            <TextField label="Fecha" type="date" value={date} onChange={(event) => setPickedDate(event.target.value)} />
            <TextField label="Válido hasta (opcional)" type="date" error={dateError} {...field("validUntil")} />
          </div>
        </FormSection>
        <FormSection icon="box" tone="pink" title="Productos o servicios">
          <ul className="flex flex-col gap-4">
            {items.map((item) => {
              const row = rows.find(({ id }) => id === item.id)
              return (
                <li key={item.id} className="rounded-lg bg-foreground/[0.03] p-4">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-[minmax(0,1fr)_6rem_9rem]">
                    <div className="col-span-2 sm:col-span-1">
                      <TextField
                        label="Detalle"
                        placeholder="Ej.: Diseño de logo"
                        maxLength={100}
                        autoComplete="off"
                        value={item.detail}
                        onChange={(event) => updateItem(item.id, { detail: event.target.value })}
                      />
                    </div>
                    <TextField
                      label="Cantidad"
                      inputMode="decimal"
                      maxLength={24}
                      autoComplete="off"
                      value={item.quantity}
                      error={row?.quantityError}
                      onChange={(event) => updateItem(item.id, { quantity: event.target.value })}
                    />
                    <TextField
                      label="Precio unitario"
                      placeholder="0"
                      inputMode="decimal"
                      maxLength={24}
                      autoComplete="off"
                      value={item.price}
                      error={row?.priceError}
                      onChange={(event) => updateItem(item.id, { price: event.target.value })}
                    />
                  </div>
                  {(items.length > 1 || !isUntouched(item)) && (
                    <IconHoverArea className="mt-3 w-fit">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Quitar ${item.detail.trim() || "este ítem"}`}
                        className="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
                      >
                        <HoverIcon name="x" size={14} />
                        Quitar
                      </button>
                    </IconHoverArea>
                  )}
                </li>
              )
            })}
          </ul>
          <IconHoverArea className="mt-4 w-full sm:w-fit">
            <button
              type="button"
              onClick={addItem}
              className={pillLinkVariants({ variant: "outline", className: "h-11 w-full cursor-pointer rounded-lg" })}
            >
              <HoverIcon name="plus" size={16} />
              Agregar ítem
            </button>
          </IconHoverArea>
        </FormSection>
        <FormSection icon="wallet" tone="brand" title="Precio final y condiciones">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              label="Descuento (%)"
              inputMode="decimal"
              error={percentError(discount)}
              {...field("discount")}
            />
            <TextField
              label="Impuesto adicional (%)"
              hint={<FieldHint>Solo si corresponde.</FieldHint>}
              inputMode="decimal"
              error={percentError(tax)}
              {...field("tax")}
            />
          </div>
          <div className="mt-5">
            <TextAreaField
              label="Condiciones de pago o entrega"
              placeholder="Ej.: 50% de anticipo y saldo contra entrega."
              rows={3}
              maxLength={1000}
              value={details.terms}
              onChange={(event) => setDetail("terms", event.target.value)}
            />
          </div>
        </FormSection>
      </FormPanel>

      <ResultColumn label="Vista previa">
        <QuoteSheet doc={doc} className="rounded-xl shadow-[0_40px_80px_-32px_rgb(26_26_26/0.5)]" />
        {!ready && (
          <p className="mt-5 text-center text-[15px] leading-relaxed text-pretty text-foreground/75">
            {rows.length > 0
              ? "Completá los ítems y revisá los campos marcados para poder compartirlo."
              : "Se va armando a medida que escribís. Agregá al menos un ítem para compartirlo."}
          </p>
        )}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <IconHoverArea>
            <button
              type="button"
              disabled={!ready}
              onClick={copy}
              className={pillLinkVariants({
                size: "lg",
                className: "w-full cursor-pointer rounded-lg px-4 disabled:pointer-events-none disabled:opacity-40",
              })}
            >
              <HoverIcon name="copy" size={16} />
              Copiar presupuesto
            </button>
          </IconHoverArea>
          <IconHoverArea>
            <button
              type="button"
              disabled={!ready}
              onClick={() => window.print()}
              className={pillLinkVariants({
                variant: "outline",
                size: "lg",
                className:
                  "w-full cursor-pointer rounded-lg bg-background px-4 disabled:pointer-events-none disabled:opacity-60",
              })}
            >
              <HoverIcon name="download" size={16} />
              Imprimir o PDF
            </button>
          </IconHoverArea>
        </div>
        {ready && manualCopy && (
          <div className="mt-4">
            <TextAreaField
              label="Seleccioná y copiá tu presupuesto"
              readOnly
              rows={8}
              value={toText(doc)}
              onFocus={(event) => event.target.select()}
            />
          </div>
        )}
      </ResultColumn>

      {/* Copia para imprimir, fuera de la página: ver "data-print-sheet" en globals.css */}
      {ready &&
        createPortal(
          <div data-print-sheet className="hidden print:block">
            <QuoteSheet doc={doc} />
          </div>,
          document.body
        )}
    </>
  )
}
