"use client"

import { useDeferredValue, useState } from "react"

import { IconBadge } from "@/components/icon-badge"
import { SearchIcon, type SearchIconHandle } from "@/components/icons/search"
import { WalletIcon } from "@/components/icons/wallet"
import { ADMIN_PAYMENTS, PAYMENT_STATUS_LABELS } from "@/content/admin-pagos"
import { useIconAnimation } from "@/hooks/use-icon-animation"
import type { AdminPayment, PaymentStatusGroup } from "@/lib/admin-payments"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

export type PaymentRow = AdminPayment & { dateLabel: string }

type Filter = "all" | PaymentStatusGroup

const FILTERS: Filter[] = ["all", "paid", "pending", "failed"]
const copy = ADMIN_PAYMENTS.payments

const STATUS_LOOK: Record<PaymentStatusGroup, { badge: string; dot: string }> = {
  paid: { badge: "bg-brand-green/15 text-brand-green-strong", dot: "bg-brand-green" },
  pending: { badge: "bg-brand-soft/50 text-foreground", dot: "bg-brand-soft" },
  failed: { badge: "text-muted-foreground ring-1 ring-border", dot: "bg-foreground/30" },
}

function StatusBadge({ payment }: { payment: PaymentRow }) {
  const look = STATUS_LOOK[payment.group]
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap",
        look.badge
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", look.dot)} />
      {PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}
    </span>
  )
}

function Identity({ payment }: { payment: PaymentRow }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-medium">
        {payment.name || <span className="text-muted-foreground">{ADMIN_PAYMENTS.noName}</span>}
      </p>
      <p className="truncate text-sm text-muted-foreground">{payment.email}</p>
    </div>
  )
}

function matches(payment: PaymentRow, filter: Filter, query: string) {
  if (filter !== "all" && payment.group !== filter) return false
  if (!query) return true
  return [payment.name, payment.email].some((value) => value.toLowerCase().includes(query))
}

// Lista de pagos con filtro por estado y buscador: tabla en escritorio y tarjetas en celular.
export function PaymentsTable({ payments }: { payments: PaymentRow[] }) {
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")
  const { iconRef: searchIconRef, triggerProps: searchTriggerProps } = useIconAnimation<SearchIconHandle>()
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())
  const visible = payments.filter((payment) => matches(payment, filter, deferredQuery))
  const count = (value: Filter) =>
    value === "all" ? payments.length : payments.filter((payment) => payment.group === value).length

  if (payments.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-lg border border-dashed border-border px-4 py-10 text-center">
        <IconBadge tone="green">
          <WalletIcon size={20} />
        </IconBadge>
        <p className="mt-4 font-heading text-lg font-semibold tracking-[-0.01em]">{copy.emptyTitle}</p>
        <p className="mt-1 text-sm text-muted-foreground">{copy.emptyText}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-1.5">
          {FILTERS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                filter === value
                  ? "bg-primary font-medium text-primary-foreground"
                  : "text-muted-foreground ring-1 ring-border hover:bg-foreground/[0.04] hover:text-foreground"
              )}
            >
              {copy.filters[value]}
              <span className={cn("text-xs", filter === value ? "text-primary-foreground/70" : "text-foreground/40")}>
                {count(value)}
              </span>
            </button>
          ))}
        </div>
        <label {...searchTriggerProps} className="relative block w-full lg:max-w-xs">
          <span className="sr-only">Buscar pagos</span>
          <SearchIcon
            ref={searchIconRef}
            size={16}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.search}
            className="h-11 w-full rounded-lg border border-border bg-background/80 pr-4 pl-10 text-sm transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 focus:border-foreground/25 focus:ring-3 focus:ring-ring/20"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-lg border border-dashed border-border px-4 py-10 text-center">
          <p className="font-heading text-lg font-semibold tracking-[-0.01em]">{copy.noResultsTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{copy.noResultsText}</p>
        </div>
      ) : (
        <>
          {/* Escritorio */}
          <div className="hidden overflow-hidden rounded-lg border border-border/70 md:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="bg-foreground/[0.025] text-xs text-muted-foreground">
                <tr>
                  <th className="w-[32%] px-4 py-3 font-medium">{copy.columns.member}</th>
                  <th className="w-[22%] px-4 py-3 font-medium">{copy.columns.plan}</th>
                  <th className="w-[16%] px-4 py-3 font-medium">{copy.columns.date}</th>
                  <th className="w-[14%] px-4 py-3 text-right font-medium">{copy.columns.amount}</th>
                  <th className="w-[16%] px-4 py-3 font-medium">{copy.columns.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {visible.map((payment) => (
                  <tr key={payment.id} className="transition-colors hover:bg-foreground/[0.02]">
                    <td className="px-4 py-3">
                      <Identity payment={payment} />
                    </td>
                    <td className="px-4 py-3">
                      <p className="truncate">{payment.planName}</p>
                      <p className="truncate text-sm text-muted-foreground">{copy.kind[payment.kind]}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{payment.dateLabel}</td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">{formatPrice(payment.amount)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge payment={payment} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Celular */}
          <ul className="flex flex-col gap-2 md:hidden">
            {visible.map((payment) => (
              <li key={payment.id} className="rounded-lg border border-border/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <Identity payment={payment} />
                  <p className="shrink-0 font-medium tabular-nums">{formatPrice(payment.amount)}</p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
                  <StatusBadge payment={payment} />
                  <span>
                    {payment.planName} · {copy.kind[payment.kind]}
                  </span>
                  <span>{payment.dateLabel}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
