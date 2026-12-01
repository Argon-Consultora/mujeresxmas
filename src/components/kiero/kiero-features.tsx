import Image from "next/image"

import { cycleTone, IconBadge } from "@/components/icon-badge"
import { HoverIcon, IconHoverArea, type IconName } from "@/components/icons/hover-icon"
import { kieroAppFont } from "@/components/kiero/kiero-app-font"
import { OrderStatus } from "@/components/kiero/order-status"
import { BlurFade } from "@/components/ui/blur-fade"
import { KIERO_APP, KIERO_PAGE } from "@/content/kiero"
import { cn } from "@/lib/utils"

// La tarjeta es del sitio (Saira, Jost, íconos de marca); la mini pantalla de arriba respeta el diseño
// de la app Kiero: Inter, grises neutros, un solo color de acción y rótulos en píldora.

type FeatureKey = (typeof KIERO_PAGE.features)[number]["key"]

const APP_CARD_CLASS = "rounded-xl border border-zinc-200 bg-white"
const CHIP_CLASS = "rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium"

function AppIcon({ name }: { name: IconName }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-kiero">
      <HoverIcon name={name} size={15} />
    </span>
  )
}

// Catálogo: buscador, categorías y un producto sin stock
function CatalogVisual() {
  const { store } = KIERO_APP
  const [first, , soldOut] = store.products
  return (
    <div className="flex w-full max-w-[15rem] flex-col gap-2">
      <span className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-400">
        <HoverIcon name="search" size={13} />
        {store.search}
      </span>
      <span className="flex gap-1.5">
        {store.categories.map((category) => (
          <span key={category} className={CHIP_CLASS}>
            {category}
          </span>
        ))}
      </span>
      <span className="grid grid-cols-2 gap-2">
        {[first, soldOut].map((product) => (
          <span key={product.name} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-zinc-100">
            <Image src={product.image} alt="" fill sizes="8rem" className="object-cover" />
            {product.soldOut && (
              <span className="absolute top-1.5 left-1.5 rounded-full bg-red-100 px-1.5 text-[0.625rem] leading-4 font-medium text-red-700">
                {store.soldOut}
              </span>
            )}
          </span>
        ))}
      </span>
    </div>
  )
}

// Combo con descuento y precio anterior tachado
function OffersVisual() {
  const { combo, store } = KIERO_APP
  return (
    <div className={cn(APP_CARD_CLASS, "flex w-full max-w-[15rem] flex-col gap-1 p-3")}>
      <span className="w-fit rounded-full bg-yellow-400 px-2 text-xs leading-5 font-medium text-yellow-900">
        {combo.tag}
      </span>
      <span className="mt-1 text-sm">{combo.name}</span>
      <span className="flex items-baseline gap-2">
        <span className="text-lg font-bold text-yellow-800">{combo.price}</span>
        <span className="text-xs text-zinc-400 line-through">{combo.oldPrice}</span>
      </span>
      <span className="text-xs text-zinc-600">{combo.text}</span>
      <span className="mt-1.5 rounded-lg bg-kiero py-1.5 text-center text-xs font-semibold text-white">
        {store.add}
      </span>
    </div>
  )
}

// Las dos formas de recibir el pedido
function DeliveryVisual() {
  return (
    <div className="flex w-full max-w-[15rem] flex-col gap-2">
      {KIERO_APP.delivery.options.map((option) => (
        <span key={option.title} className={cn(APP_CARD_CLASS, "flex items-center gap-2.5 p-2.5")}>
          <AppIcon name={option.icon} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-medium">{option.title}</span>
            <span className="text-xs text-zinc-500">{option.text}</span>
          </span>
          <HoverIcon name="chevron-down" size={14} className="-rotate-90 text-zinc-500" />
        </span>
      ))}
    </div>
  )
}

// Un pedido para otro día
function ScheduleVisual() {
  const { schedule } = KIERO_APP
  return (
    <div className={cn(APP_CARD_CLASS, "flex w-full max-w-[15rem] flex-col gap-1.5 p-3")}>
      <span className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{KIERO_APP.orders.items[3].id}</span>
        <OrderStatus status="scheduled" className="text-[0.6875rem]" />
      </span>
      <span className="flex items-center gap-1.5 text-xs text-zinc-600">
        <HoverIcon name="calendar-days" size={13} />
        {schedule.date} · {schedule.time}
      </span>
    </div>
  )
}

// Los estados de un pedido, uno debajo del otro
function OrdersVisual() {
  const items = KIERO_APP.orders.items.slice(0, 3)
  return (
    <ul className="flex w-full max-w-[15rem] flex-col gap-1.5">
      {items.map((order) => (
        <li key={order.id} className={cn(APP_CARD_CLASS, "flex items-center justify-between gap-2 px-2.5 py-1.5")}>
          <span className="text-xs font-medium">{order.id}</span>
          <OrderStatus status={order.status} className="text-[0.6875rem]" />
        </li>
      ))}
    </ul>
  )
}

// Pago recibido, en el verde de éxito de la app
function PaymentsVisual() {
  const { paid } = KIERO_APP
  return (
    <div className="flex w-full max-w-[15rem] flex-col items-center gap-1.5 rounded-xl bg-emerald-50 p-4 text-center">
      <span className="flex size-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <HoverIcon name="circle-check" size={18} />
      </span>
      <span className="text-base font-semibold tracking-[-0.02em]">{paid.title}</span>
      <span className="text-xs text-zinc-600">{paid.text}</span>
    </div>
  )
}

const VISUALS: Record<FeatureKey, () => React.ReactNode> = {
  catalog: CatalogVisual,
  offers: OffersVisual,
  delivery: DeliveryVisual,
  schedule: ScheduleVisual,
  orders: OrdersVisual,
  payments: PaymentsVisual,
}

// Grilla de funciones de la tienda: cada tarjeta lleva una mini pantalla de la app arriba y el texto abajo
export function KieroFeatures() {
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {KIERO_PAGE.features.map((feature, index) => {
        const Visual = VISUALS[feature.key]
        return (
          <li key={feature.key} className="min-w-0">
            <BlurFade inView delay={(index % 3) * 0.06} className="h-full">
              <IconHoverArea className="flex h-full flex-col overflow-hidden rounded-xl bg-background shadow-[0_18px_40px_-28px_rgb(26_26_26/0.35)] ring-1 ring-foreground/[0.06]">
                <div
                  className={cn(
                    kieroAppFont.className,
                    "flex h-52 items-center justify-center bg-zinc-100 p-5 text-zinc-900 antialiased"
                  )}
                >
                  <Visual />
                </div>
                <div className="flex flex-1 items-start gap-3.5 p-5">
                  <IconBadge tone={cycleTone(index)} size="sm">
                    <HoverIcon name={feature.icon} size={17} />
                  </IconBadge>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-heading text-lg leading-snug font-semibold">{feature.title}</h3>
                    <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{feature.text}</p>
                  </div>
                </div>
              </IconHoverArea>
            </BlurFade>
          </li>
        )
      })}
    </ul>
  )
}
