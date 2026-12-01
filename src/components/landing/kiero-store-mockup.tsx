"use client"

import Image from "next/image"
import { motion, useReducedMotion } from "motion/react"

import { HoverIcon, type IconName } from "@/components/icons/hover-icon"
import { kieroAppFont } from "@/components/kiero/kiero-app-font"
import { OrderStatus } from "@/components/kiero/order-status"
import { KIERO_APP } from "@/content/kiero"
import { cn } from "@/lib/utils"

// Las pantallas y tarjetas de esta maqueta respetan el diseño de la app Kiero (Inter, grises neutros,
// un solo color de acción y rótulos en píldora), no la identidad del sitio.

const ease = [0.16, 1, 0.3, 1] as const // curva de entrada

const APP_CLASS = cn(kieroAppFont.className, "text-zinc-900 antialiased")
const FLOAT_CARD_CLASS = cn(
  APP_CLASS,
  "rounded-2xl bg-white shadow-[0_24px_48px_-20px_rgb(24_24_27/0.4)] ring-1 ring-zinc-200"
)

// Ícono de la app: rojo de acción sobre un círculo rojo muy claro
function AppIcon({ name, size = 15, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <span
      className={cn("flex size-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-kiero", className)}
    >
      <HoverIcon name={name} size={size} />
    </span>
  )
}

// Marco de celular con barra de estado arriba y la barra de la app abajo (Inicio, Catálogo, Carrito, Cuenta)
function Phone({ active, className, children }: { active: number; className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-[2.2rem] bg-zinc-900 p-2 shadow-[0_50px_90px_-30px_rgb(24_24_27/0.55)] ring-1 ring-zinc-900/10",
        className
      )}
    >
      <div className={cn(APP_CLASS, "relative flex aspect-[9/19] flex-col overflow-hidden rounded-[1.7rem] bg-white")}>
        <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[0.625rem] font-semibold">
          9:41
          <span className="absolute top-2 left-1/2 h-4 w-14 -translate-x-1/2 rounded-full bg-zinc-900" />
          <span className="flex items-end gap-0.5">
            <span className="h-1 w-0.5 rounded-sm bg-zinc-900" />
            <span className="h-1.5 w-0.5 rounded-sm bg-zinc-900" />
            <span className="h-2 w-0.5 rounded-sm bg-zinc-900" />
            <span className="ml-1 h-2 w-4 rounded-[3px] border border-zinc-900/70" />
          </span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
        <div className="flex items-center justify-around border-t border-zinc-200 px-2 pt-1.5 pb-2.5">
          {KIERO_APP.tabs.map((tab, index) => (
            <span
              key={tab.label}
              className={cn(
                "flex flex-col items-center gap-0.5 text-[0.4375rem]",
                index === active ? "font-semibold text-zinc-900" : "text-zinc-600"
              )}
            >
              <HoverIcon name={tab.icon} size={13} className={index === active ? "text-kiero" : "text-zinc-700"} />
              {tab.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

// Encabezado de la app: título y el modo de entrega elegido en una píldora
function AppHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2">
      <span className="truncate text-[0.8125rem] leading-tight font-semibold tracking-[-0.02em]">{title}</span>
      <span className="flex shrink-0 items-center gap-1 rounded-full border border-zinc-200 px-1.5 py-0.5 text-[0.4375rem] font-medium">
        <HoverIcon name="box" size={8} className="text-kiero" />
        {KIERO_APP.store.mode}
      </span>
    </div>
  )
}

// Catálogo: buscador, categorías y productos con oferta y sin stock
function StoreScreen() {
  const { store } = KIERO_APP
  return (
    <>
      <AppHeader title={store.name} />
      <div className="px-3">
        <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2 py-1.5 text-[0.5rem] text-zinc-400">
          <HoverIcon name="search" size={9} />
          {store.search}
        </div>
        <div className="flex gap-1 py-2">
          {store.categories.map((category) => (
            <span key={category} className="rounded-full border border-zinc-200 px-2 py-0.5 text-[0.5rem] font-medium">
              {category}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {store.products.map((product) => (
            <div key={product.name} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-zinc-200">
              <div className="relative aspect-[5/4] bg-zinc-100">
                <Image src={product.image} alt="" fill sizes="8rem" className="object-cover" />
                {product.discount && (
                  <span className="absolute top-1 left-1 rounded-full bg-yellow-400 px-1.5 text-[0.4375rem] leading-[0.9rem] font-medium text-yellow-900">
                    {product.discount}
                  </span>
                )}
                {product.soldOut && (
                  <span className="absolute top-1 left-1 rounded-full bg-red-100 px-1.5 text-[0.4375rem] leading-[0.9rem] font-medium text-red-700">
                    {store.soldOut}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-0.5 p-1.5">
                <span className="truncate text-[0.5rem] leading-tight">{product.name}</span>
                <span className="flex items-baseline gap-1">
                  <span className={cn("text-[0.625rem] leading-none font-bold", product.oldPrice && "text-yellow-800")}>
                    {product.price}
                  </span>
                  {product.oldPrice && (
                    <span className="text-[0.4375rem] text-zinc-400 line-through">{product.oldPrice}</span>
                  )}
                </span>
                <span
                  className={cn(
                    "mt-0.5 rounded-md py-0.5 text-center text-[0.4375rem] font-semibold",
                    product.soldOut ? "bg-zinc-100 text-zinc-400" : "bg-kiero text-white"
                  )}
                >
                  {store.add}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// Inicio de la tienda: los pedidos con su estado
function OrdersScreen() {
  const { orders, store } = KIERO_APP
  return (
    <>
      <AppHeader title={store.name} />
      <div className="flex min-h-0 flex-1 flex-col px-3">
        <span className="mt-2.5 mb-2 text-[0.8125rem] leading-none font-semibold tracking-[-0.02em]">
          {orders.title}
        </span>
        <ul className="flex flex-col gap-1.5">
          {orders.items.map((order) => (
            <li key={order.id} className="flex flex-col gap-1 rounded-lg border border-zinc-200 p-1.5">
              <span className="flex items-center justify-between gap-1">
                <span className="text-[0.5rem] font-medium">{order.id}</span>
                <OrderStatus status={order.status} className="text-[0.4375rem]" />
              </span>
              {order.note && <span className="text-[0.4375rem] text-zinc-600">{order.note}</span>}
              <span className="flex justify-between border-t border-zinc-200 pt-1 text-[0.4375rem]">
                1 × {order.item}
                <span>{order.price}</span>
              </span>
            </li>
          ))}
        </ul>
        <span className="mt-auto mb-2 rounded-lg bg-kiero py-1.5 text-center text-[0.5rem] font-semibold text-white">
          {orders.cta}
        </span>
      </div>
    </>
  )
}

// Tarjeta flotante: la clienta elige envío o retiro
function DeliveryCard({ className }: { className?: string }) {
  const { delivery } = KIERO_APP
  return (
    <div className={cn(FLOAT_CARD_CLASS, "flex w-[14.5rem] flex-col gap-2 p-3", className)}>
      <span className="text-sm leading-tight font-semibold tracking-[-0.02em]">{delivery.title}</span>
      {delivery.options.map((option) => (
        <span key={option.title} className="flex items-center gap-2.5 rounded-xl border border-zinc-200 p-2">
          <AppIcon name={option.icon} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs font-medium">{option.title}</span>
            <span className="text-[0.6875rem] text-zinc-500">{option.text}</span>
          </span>
          <HoverIcon name="chevron-down" size={13} className="-rotate-90 text-zinc-500" />
        </span>
      ))}
    </div>
  )
}

// Tarjeta flotante: aviso de pedido nuevo, con el ícono de la app
function PushCard({ className }: { className?: string }) {
  const { push } = KIERO_APP
  return (
    <div className={cn(FLOAT_CARD_CLASS, "flex items-center gap-3 p-2.5", className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-kiero text-base font-bold text-white">
        K
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex justify-between text-[0.625rem] text-zinc-500">
          {push.app}
          <span>{push.time}</span>
        </span>
        <span className="text-sm leading-tight font-semibold">{push.title}</span>
        <span className="truncate text-xs text-zinc-500">{push.text}</span>
      </div>
    </div>
  )
}

// Tarjeta flotante: pago recibido, en el verde de éxito de la app
function PaidCard({ className }: { className?: string }) {
  const { paid } = KIERO_APP
  return (
    <div className={cn(FLOAT_CARD_CLASS, "flex items-center gap-3 bg-emerald-50 p-3 ring-emerald-100", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <HoverIcon name="circle-check" size={16} />
      </span>
      <div className="flex flex-col">
        <span className="text-sm font-semibold">{paid.title}</span>
        <span className="text-xs text-zinc-600">{paid.text}</span>
      </div>
    </div>
  )
}

// Tarjeta flotante: link y QR para compartir
function ShareCard({ className }: { className?: string }) {
  const { share } = KIERO_APP
  return (
    <div className={cn(FLOAT_CARD_CLASS, "flex max-w-[15rem] items-center gap-3 p-3", className)}>
      <AppIcon name="link" />
      <div className="flex flex-col">
        <span className="text-sm font-semibold">{share.title}</span>
        <span className="text-xs leading-snug text-zinc-500">{share.text}</span>
      </div>
    </div>
  )
}

function useEnter() {
  const reduce = useReducedMotion() ?? false
  return (delay: number, from: Record<string, number>) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, ...from },
    whileInView: { opacity: 1, x: 0, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 1.1, delay, ease },
  })
}

// Resplandores del sitio detrás de la maqueta (son parte de la página, no de la app)
function Glows() {
  return (
    <>
      <div className="absolute inset-x-[12%] top-[12%] bottom-[12%] -z-10 rounded-full bg-brand-green/35 blur-[80px]" />
      <div className="absolute right-0 bottom-0 -z-10 size-56 rounded-full bg-brand-soft/60 blur-[80px]" />
    </>
  )
}

// Maqueta del inicio: el catálogo adelante, los pedidos detrás, el aviso de un pedido nuevo y el link
// para compartir. Entra en escena por partes.
export function KieroStoreMockup() {
  const enter = useEnter()
  return (
    <div aria-hidden className="relative mx-auto h-[30rem] w-full max-w-xl sm:h-[36rem]">
      <Glows />
      <motion.p
        {...enter(0.9, { y: 8 })}
        className="absolute top-0 left-[2%] hidden font-hand text-2xl leading-none font-semibold text-brand-green-strong sm:block sm:text-3xl"
      >
        {KIERO_APP.note}
      </motion.p>

      <motion.div {...enter(0.15, { x: -30, y: 30 })} className="absolute top-[15%] left-[2%] sm:left-[6%]">
        <Phone active={0} className="w-[10.5rem] -rotate-[7deg] sm:w-[13rem]">
          <OrdersScreen />
        </Phone>
      </motion.div>

      <motion.div {...enter(0, { y: 50 })} className="absolute top-[10%] right-[4%] sm:right-[10%]">
        <Phone active={1} className="w-[12rem] rotate-[3deg] sm:w-[15rem]">
          <StoreScreen />
        </Phone>
      </motion.div>

      <motion.div
        {...enter(1.2, { y: -14, scale: 0.85 })}
        className="absolute top-[2%] right-0 z-10 w-[13.5rem] sm:-right-4 sm:w-[15rem]"
      >
        <PushCard className="motion-safe:animate-float" />
      </motion.div>

      <motion.div {...enter(1.45, { y: 14 })} className="absolute bottom-[3%] left-0 z-10 sm:bottom-[6%]">
        <ShareCard className="motion-safe:animate-float [animation-delay:1.5s]" />
      </motion.div>
    </div>
  )
}

// Maqueta de la portada de Kiero: el catálogo en un celular, con la elección de entrega, el pedido
// nuevo y el pago recibido flotando alrededor.
export function KieroHeroMockup() {
  const enter = useEnter()
  return (
    <div aria-hidden className="relative mx-auto h-[32rem] w-full max-w-xl sm:h-[38rem]">
      <Glows />
      <motion.div {...enter(0, { y: 50 })} className="absolute top-[4%] left-1/2 -translate-x-1/2">
        <Phone active={1} className="w-[14rem] sm:w-[16.5rem]">
          <StoreScreen />
        </Phone>
      </motion.div>

      <motion.div {...enter(0.7, { x: -24 })} className="absolute top-[30%] -left-2 z-10 sm:left-0">
        <DeliveryCard className="w-[12.5rem] motion-safe:animate-float sm:w-[14.5rem]" />
      </motion.div>

      <motion.div
        {...enter(1, { y: -14, scale: 0.85 })}
        className="absolute top-0 right-0 z-10 w-[13rem] sm:-right-2 sm:w-[15rem]"
      >
        <PushCard className="motion-safe:animate-float [animation-delay:0.8s]" />
      </motion.div>

      <motion.div {...enter(1.3, { y: 14 })} className="absolute right-0 bottom-[6%] z-10 sm:-right-2">
        <PaidCard className="motion-safe:animate-float [animation-delay:1.6s]" />
      </motion.div>
    </div>
  )
}
