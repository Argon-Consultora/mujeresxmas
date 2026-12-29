import Link from "next/link"

import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"

// Barra fija abajo en las vistas previas, para volver a editar.
export function PreviewBar({ editHref }: { editHref: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <IconHoverArea className="pointer-events-auto flex max-w-full items-center gap-3 rounded-lg bg-primary py-1.5 pr-1.5 pl-4 text-primary-foreground shadow-[0_16px_40px_-16px_rgb(26_26_26/0.6)]">
        <p className="truncate text-sm">Vista previa de lo último guardado</p>
        <Link
          href={editHref}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-primary-foreground px-3.5 text-sm font-medium text-primary transition-opacity outline-none hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          <HoverIcon name="square-pen" size={14} />
          Editar
        </Link>
      </IconHoverArea>
    </div>
  )
}
