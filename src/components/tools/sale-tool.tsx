"use client"

import { useState } from "react"

import { TextField } from "@/components/forms/text-field"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { pillLinkVariants } from "@/components/pill-link"
import { FieldHint, FormPanel, FormSection, ResultColumn } from "@/components/tools/tool-ui"
import { DotPattern } from "@/components/ui/dot-pattern"
import { calculateSale, formatNumber, formatPercent, formatPesos, parseAmount } from "@/lib/tools"
import { cn } from "@/lib/utils"

const EMPTY = { price: "", cost: "", extraCosts: "0", fee: "0", discount: "0", target: "" }
const EXAMPLE = { price: "12000", cost: "9200", extraCosts: "600", fee: "0", discount: "10", target: "25" }

type Field = keyof typeof EMPTY

const isPercent = (value: number) => value >= 0 && value < 100

// Qué acepta cada campo. NaN (algo que no es un número) nunca pasa.
const RULES: Record<Field, { valid: (value: number) => boolean; error: string }> = {
  price: { valid: (value) => value > 0, error: "Tiene que ser mayor que cero." },
  cost: { valid: (value) => value >= 0, error: "Revisá el importe." },
  extraCosts: { valid: (value) => value >= 0, error: "Revisá el importe." },
  fee: { valid: isPercent, error: "Tiene que ser menor al 100%." },
  discount: { valid: isPercent, error: "Tiene que ser menor al 100%." },
  target: { valid: isPercent, error: "Tiene que ser menor al 100%." },
}

export function SaleTool() {
  const [values, setValues] = useState(EMPTY)
  const amounts = Object.fromEntries(
    Object.entries(values).map(([field, value]) => [field, parseAmount(value)])
  ) as Record<Field, number>

  const errorFor = (field: Field) =>
    values[field].trim() && !RULES[field].valid(amounts[field]) ? RULES[field].error : undefined
  const fields = Object.keys(values) as Field[]
  const ready = Boolean(values.price.trim() && values.cost.trim())
  const invalid = fields.some(errorFor)

  const inputProps = (field: Field) => ({
    value: values[field],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setValues((current) => ({ ...current, [field]: event.target.value })),
    error: errorFor(field),
    inputMode: "decimal" as const,
    autoComplete: "off",
    maxLength: 24,
  })

  return (
    <>
      <FormPanel>
        <FormSection icon="wallet" tone="pink" title="Los números de una venta">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Precio de venta ($)" placeholder="Ej.: 12000" {...inputProps("price")} />
            <TextField label="Costo de reposición ($)" placeholder="Ej.: 9200" {...inputProps("cost")} />
            <TextField
              label="Otros costos por venta ($)"
              hint={<FieldHint>Envase, envío a tu cargo, mano de obra variable, etc.</FieldHint>}
              {...inputProps("extraCosts")}
            />
            <TextField label="Comisión sobre la venta (%)" {...inputProps("fee")} />
            <TextField label="Descuento para simular (%)" {...inputProps("discount")} />
            <TextField label="Margen objetivo (%) (opcional)" placeholder="Ej.: 25" {...inputProps("target")} />
          </div>
          <IconHoverArea className="mt-6 w-full sm:w-fit">
            <button
              type="button"
              onClick={() => setValues(EXAMPLE)}
              className={pillLinkVariants({ variant: "outline", className: "h-11 w-full cursor-pointer rounded-lg" })}
            >
              <HoverIcon name="sparkles" size={16} />
              Probar con un ejemplo
            </button>
          </IconHoverArea>
          <p className="mt-5 text-sm leading-relaxed text-pretty text-muted-foreground">
            Usá importes de la misma moneda y con el mismo criterio de impuestos. No vuelvas a sumar la comisión en
            otros costos.
          </p>
        </FormSection>
      </FormPanel>

      <ResultColumn label="Tu resultado por venta">
        <div className="surface-dark relative isolate overflow-hidden rounded-xl bg-mesh-ink p-6 shadow-[0_40px_80px_-32px_rgb(26_26_26/0.7)] sm:p-9">
          <DotPattern
            width={22}
            height={22}
            cr={1.2}
            className="-z-10 text-background/20 [mask-image:radial-gradient(70%_70%_at_80%_10%,white,transparent)]"
          />
          <h2 className="font-heading text-lg font-medium text-white/80">Te queda por venta</h2>
          {ready && !invalid ? (
            <SaleResult amounts={amounts} hasTarget={Boolean(values.target.trim())} />
          ) : (
            <>
              <BigAmount amount={0} className="text-white/30" />
              <span aria-hidden className="mt-7 block h-5 rounded-md bg-white/10" />
              <p role="status" className="mt-6 leading-relaxed text-white/80">
                {invalid
                  ? "Revisá los campos marcados para ver el resultado."
                  : "Ingresá el precio y el costo para empezar, o probá con el ejemplo."}
              </p>
            </>
          )}
        </div>
      </ResultColumn>
    </>
  )
}

// Más chico cuanto más largo es el importe, para que entre siempre en un renglón
function BigAmount({ amount, className }: { amount: number; className?: string }) {
  const digits = formatPesos(amount).length
  return (
    <p
      className={cn(
        "mt-2 font-heading leading-none font-semibold tracking-[-0.03em] whitespace-nowrap",
        digits > 14 ? "text-3xl sm:text-4xl" : digits > 11 ? "text-4xl sm:text-5xl" : "text-5xl sm:text-7xl",
        className
      )}
    >
      {formatPesos(amount)}
    </p>
  )
}

function DarkRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-white/80">{label}</dt>
      <dd className="shrink-0 font-semibold tabular-nums">{value}</dd>
    </div>
  )
}

// A dónde va lo que se cobra: costo, otros costos, comisión y lo que queda
function PriceBreakdown({
  price,
  parts,
}: {
  price: number
  parts: { label: string; amount: number; color: string }[]
}) {
  const shown = parts.filter(({ amount }) => amount > 0)
  // Si se pierde plata, los costos superan el precio: la barra se reparte entre los costos
  const total = Math.max(
    price,
    shown.reduce((sum, { amount }) => sum + amount, 0)
  )
  return (
    <div className="mt-8">
      <h3 className="text-sm text-white/80">De los {formatPesos(price)} que cobrás</h3>
      <div aria-hidden className="mt-3 flex h-5 gap-1">
        {shown.map(({ label, amount, color }) => (
          <span
            key={label}
            className={cn("min-w-1 rounded-sm transition-[flex-grow] duration-700 ease-premium", color)}
            style={{ flex: `${amount / total} 0 0` }}
          />
        ))}
      </div>
      <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {shown.map(({ label, amount, color }) => (
          <div key={label} className="flex items-start gap-2.5">
            <span aria-hidden className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", color)} />
            <div className="min-w-0">
              <dt className="text-sm text-white/80">{label}</dt>
              <dd className="font-semibold tabular-nums">{formatPesos(amount)}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}

function SaleResult({ amounts, hasTarget }: { amounts: Record<Field, number>; hasTarget: boolean }) {
  const { base, discounted, volume, minimumPrice } = calculateSale({
    price: amounts.price,
    cost: amounts.cost,
    extraCosts: amounts.extraCosts,
    feePercent: amounts.fee,
    discountPercent: amounts.discount,
    targetPercent: hasTarget ? amounts.target : null,
  })
  const comparison = [
    { label: "Precio normal", ...base, color: "bg-brand-green" },
    { label: `Con ${formatPercent(amounts.discount)} de descuento`, ...discounted, color: "bg-brand-soft" },
  ]
  const longest = Math.max(base.left, discounted.left)

  return (
    <>
      <BigAmount amount={base.left} className={cn(base.left <= 0 && "text-brand-soft")} />
      <p className="mt-4 text-white/80">
        Es un margen del <strong className="font-semibold text-white">{formatPercent(base.margin)}</strong> sobre el
        precio.
      </p>
      {base.left <= 0 && (
        <p className="mt-3 font-medium text-brand-soft">La venta no deja aporte para cubrir tus gastos fijos.</p>
      )}

      <PriceBreakdown
        price={base.price}
        parts={[
          { label: "Costo de reposición", amount: amounts.cost, color: "bg-brand-soft" },
          { label: "Otros costos", amount: amounts.extraCosts, color: "bg-white/50" },
          { label: "Comisión", amount: base.fee, color: "bg-brand" },
          { label: "Te queda", amount: base.left, color: "bg-brand-green" },
        ]}
      />

      {amounts.discount > 0 && (
        <div className="mt-8 rounded-lg bg-white/[0.07] p-5">
          <h3 className="font-heading text-lg font-semibold">¿Conviene el descuento?</h3>
          <dl className="mt-4 flex flex-col gap-4">
            {comparison.map(({ label, price, left, margin, color }) => (
              <div key={label}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt className="text-[15px] text-white/80">
                    {label} · {formatPesos(price)}
                  </dt>
                  <dd className="ml-auto text-[15px] font-semibold tabular-nums">
                    Te queda {formatPesos(left)} ({formatPercent(margin)})
                  </dd>
                </div>
                <span aria-hidden className="mt-2 block h-2.5 overflow-hidden rounded-sm bg-white/10">
                  <span
                    className={cn("block h-full rounded-sm transition-[width] duration-700 ease-premium", color)}
                    style={{ width: `${longest > 0 ? Math.max(0, (left / longest) * 100) : 0}%` }}
                  />
                </span>
              </div>
            ))}
          </dl>
          {volume !== null ? (
            <p className="mt-5 leading-relaxed text-pretty">
              Necesitás vender{" "}
              <strong className="font-semibold text-brand-soft">
                {formatNumber(Math.ceil(volume * 100 - 1e-9) / 100)} veces
              </strong>{" "}
              la cantidad para mantener el aporte total.
            </p>
          ) : (
            discounted.left <= 0 && (
              <p className="mt-5 font-medium text-brand-soft">Con este descuento no queda aporte por venta.</p>
            )
          )}
        </div>
      )}

      {minimumPrice !== null ? (
        <dl className="mt-5 border-y border-white/15">
          <DarkRow
            label={`Precio mínimo para un margen del ${formatPercent(amounts.target)}`}
            value={formatPesos(minimumPrice)}
          />
        </dl>
      ) : (
        hasTarget && (
          <p className="mt-5 font-medium text-brand-soft">
            La comisión y el margen objetivo juntos deben sumar menos de 100%.
          </p>
        )
      )}
      <p className="mt-5 text-sm leading-relaxed text-pretty text-white/75">
        Lo que queda ayuda a pagar gastos fijos y generar ganancia. No es la ganancia neta del negocio.
      </p>
    </>
  )
}
