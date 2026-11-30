import type { Metadata } from "next"
import { Suspense } from "react"

import { AccountCard } from "@/components/account/account-card"
import { AdminEmpty, AdminLoadError, AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { PaymentsTable, type PaymentRow } from "@/components/admin/payments-table"
import { Band } from "@/components/page-band"
import { BlurFade } from "@/components/ui/blur-fade"
import { NumberTicker } from "@/components/ui/number-ticker"
import { ADMIN_PAYMENTS } from "@/content/admin-pagos"
import { getAdminPayments, type AdminSubscription } from "@/lib/admin-payments"
import { formatDateTime, formatPrice, formatShortDate } from "@/lib/format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Pagos · Administración",
  robots: { index: false },
}

const STAT_TONES = ["bg-brand-green/15", "bg-brand-soft/35", "bg-foreground/5", "bg-brand-green/15"]

// Sección Pagos: cobros de Pay per TIC y suscripciones a planes pagos. El acceso lo valida el layout.
export default function AdminPaymentsPage() {
  return (
    <Suspense
      fallback={
        <Band className="py-3 md:py-3">
          <AdminSectionSkeleton />
        </Band>
      }
    >
      <PaymentsDashboard />
    </Suspense>
  )
}

async function PaymentsDashboard() {
  const data = await getAdminPayments()
  if (!data) {
    return (
      <Band className="py-3 md:py-3">
        <AdminLoadError />
      </Band>
    )
  }

  const { stats } = data
  const cards: { label: string; value: number; money?: boolean }[] = [
    { label: ADMIN_PAYMENTS.stats.collected, value: stats.collectedThisMonth, money: true },
    { label: ADMIN_PAYMENTS.stats.active, value: stats.activeSubscriptions },
    { label: ADMIN_PAYMENTS.stats.canceling, value: stats.canceling },
    { label: ADMIN_PAYMENTS.stats.pending, value: stats.pending },
  ]
  const rows: PaymentRow[] = data.payments.map((payment) => ({ ...payment, dateLabel: formatDateTime(payment.date) }))

  return (
    <Band className="flex flex-col gap-4 py-3 pb-16 md:py-3 md:pb-20">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {cards.map((card, i) => (
          <BlurFade key={card.label} delay={0.1 + i * 0.05} inView className="h-full">
            <div
              className={cn(
                "flex h-full flex-col justify-between gap-4 rounded-xl p-5 sm:p-6",
                STAT_TONES[i % STAT_TONES.length]
              )}
            >
              <p className="text-sm leading-snug">{card.label}</p>
              <p
                className={cn(
                  "font-heading leading-none font-semibold tracking-[-0.01em]",
                  card.money ? "text-3xl sm:text-4xl" : "text-5xl"
                )}
              >
                {card.money ? (
                  formatPrice(card.value)
                ) : card.value === 0 ? (
                  0
                ) : (
                  <NumberTicker value={card.value} className="text-inherit" />
                )}
              </p>
            </div>
          </BlurFade>
        ))}
      </div>

      <BlurFade delay={0.3} inView>
        <AccountCard>
          <SectionHeader
            title={ADMIN_PAYMENTS.subscriptions.title}
            description={ADMIN_PAYMENTS.subscriptions.description}
            aside={<ModeNote mode={data.mode} />}
          />
          {data.subscriptions.length === 0 ? (
            <AdminEmpty
              icon="sparkles"
              tone="pink"
              title={ADMIN_PAYMENTS.subscriptions.emptyTitle}
              text={ADMIN_PAYMENTS.subscriptions.emptyText}
            />
          ) : (
            <ul className="divide-y divide-border/70">
              {data.subscriptions.map((subscription) => (
                <SubscriptionRow key={subscription.userId} subscription={subscription} />
              ))}
            </ul>
          )}
        </AccountCard>
      </BlurFade>

      <BlurFade delay={0.36} inView>
        <AccountCard>
          <SectionHeader title={ADMIN_PAYMENTS.payments.title} description={ADMIN_PAYMENTS.payments.description} />
          <PaymentsTable payments={rows} />
        </AccountCard>
      </BlurFade>
    </Band>
  )
}

function SectionHeader({ title, description, aside }: { title: string; description: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h2 className="font-heading text-xl font-semibold tracking-[-0.01em]">{title}</h2>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {aside}
    </div>
  )
}

function ModeNote({ mode }: { mode: keyof typeof ADMIN_PAYMENTS.mode }) {
  return (
    <p className="inline-flex w-fit shrink-0 items-center gap-2 rounded-md bg-foreground/[0.05] px-3 py-1.5 text-xs text-muted-foreground lg:max-w-xs">
      <span
        aria-hidden
        className={cn("size-1.5 shrink-0 rounded-full", mode === "live" ? "bg-brand-green" : "bg-brand")}
      />
      {ADMIN_PAYMENTS.mode[mode]}
    </p>
  )
}

function SubscriptionRow({ subscription }: { subscription: AdminSubscription }) {
  const copy = ADMIN_PAYMENTS.subscriptions
  const date = formatShortDate(subscription.renewsAt)
  return (
    <li className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center md:justify-between md:gap-6">
      <div className="min-w-0">
        <p className="truncate text-[15px] font-medium">
          {subscription.name || <span className="text-muted-foreground">{ADMIN_PAYMENTS.noName}</span>}
        </p>
        <p className="truncate text-sm text-muted-foreground">{subscription.email}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 text-sm">
        <span className="inline-flex h-6 items-center rounded-md bg-brand-soft px-2.5 text-xs font-medium">
          {subscription.planName}
        </span>
        <span className="font-medium tabular-nums">
          {formatPrice(subscription.amount)} <span className="font-normal text-muted-foreground">{copy.perMonth}</span>
        </span>
        <span
          className={cn(
            "inline-flex h-6 items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap",
            subscription.canceled ? "bg-foreground/[0.06] text-foreground" : "bg-brand-green/15 text-brand-green-strong"
          )}
        >
          <span
            aria-hidden
            className={cn("size-1.5 rounded-full", subscription.canceled ? "bg-brand" : "bg-brand-green")}
          />
          {(subscription.canceled ? copy.ends : copy.renews).replace("{date}", date)}
        </span>
        {!subscription.canceled && (
          <span className="inline-flex h-6 items-center rounded-md px-2 text-xs whitespace-nowrap text-muted-foreground ring-1 ring-border">
            {subscription.autoDebit ? copy.autoDebit : copy.noAutoDebit}
          </span>
        )}
      </div>
    </li>
  )
}
