import { KIERO_APP, type OrderStatusKey } from "@/content/kiero"
import { cn } from "@/lib/utils"

// Colores de cada estado de pedido según el diseño de la app: gris en todos menos "Entregado", en verde.
const STATUS_CLASS: Record<OrderStatusKey, string> = {
  received: "bg-zinc-100 text-zinc-600",
  preparing: "bg-zinc-100 text-zinc-600",
  delivered: "bg-emerald-100 text-emerald-700",
  scheduled: "bg-zinc-100 text-zinc-600",
}

// Rótulo de estado de un pedido, como en la app (sirve en la maqueta y en las tarjetas de la página)
export function OrderStatus({ status, className }: { status: OrderStatusKey; className?: string }) {
  return (
    <span
      className={cn("shrink-0 rounded-full px-2 py-0.5 font-medium whitespace-nowrap", STATUS_CLASS[status], className)}
    >
      {KIERO_APP.statuses[status]}
    </span>
  )
}
