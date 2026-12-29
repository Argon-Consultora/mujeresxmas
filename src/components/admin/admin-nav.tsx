"use client"

import { motion } from "motion/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useId, useState } from "react"

import { setShowPendingSections } from "@/app/actions/admin"
import { ActionForm } from "@/components/forms/action-form"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { ADMIN_NAV, ROUTES } from "@/config/navigation"
import { cn } from "@/lib/utils"

type AdminNavItem = (typeof ADMIN_NAV)[number]["items"][number]

// "Usuarios" es la raíz del panel: las demás quedan activas también en sus subpáginas
const isActive = (item: AdminNavItem, pathname: string) =>
  item.href === ROUTES.admin ? pathname === item.href : pathname.startsWith(item.href)

// Navegación del panel. En escritorio, barra lateral fija; en celular y tablet, un botón con la sección
// actual que abre la lista. Las secciones en preparación se ven solo con showPending (o si estás en una).
export function AdminNav({ showPending }: { showPending: boolean }) {
  const pathname = usePathname()
  const listId = useId()
  // Guarda en qué página se abrió: al cambiar de sección, la lista se cierra sola
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === pathname

  const groups = ADMIN_NAV.map(({ title, items }) => ({
    title,
    items: (items as readonly AdminNavItem[]).filter(
      (item) => !("pending" in item) || showPending || isActive(item, pathname)
    ),
  }))
  const current = groups.flatMap((group) => group.items).find((item) => isActive(item, pathname))

  return (
    <nav
      aria-label="Secciones del panel"
      className="pt-4 lg:sticky lg:top-[57px] lg:max-h-[calc(100svh-57px)] lg:self-start lg:overflow-y-auto lg:pt-6 lg:pb-8 lg:[scrollbar-width:thin]"
    >
      <IconHoverArea className="lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpenAt(open ? null : pathname)}
          className="flex h-12 w-full cursor-pointer items-center gap-3 rounded-lg bg-background px-4 font-medium shadow-[0_8px_24px_-16px_rgb(26_26_26/0.4)] ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          {current && <HoverIcon name={current.icon} size={18} className="text-brand-green-strong" />}
          {current?.label ?? "Secciones"}
          <span className="ml-auto text-sm font-normal text-muted-foreground">{open ? "Cerrar" : "Ver secciones"}</span>
          <span className={cn("transition-transform duration-300", open && "rotate-180")}>
            <HoverIcon name="chevron-down" size={16} />
          </span>
        </button>
      </IconHoverArea>

      <div
        id={listId}
        className={cn(
          "mt-2 rounded-lg bg-background p-4 ring-1 ring-border lg:mt-0 lg:block lg:rounded-none lg:bg-transparent lg:p-0 lg:ring-0",
          !open && "hidden"
        )}
      >
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-1 lg:gap-y-7">
          {groups.map(({ title, items }) => (
            <div key={title} className="min-w-0">
              <h2 className="px-3 pb-1.5 text-[13px] text-muted-foreground lg:px-4">{title}</h2>
              <ul className="flex flex-col gap-0.5">
                {items.map((item) => (
                  <NavItem key={item.href} item={item} active={item === current} />
                ))}
              </ul>
            </div>
          ))}
        </div>

        <IconHoverArea className="mt-4 border-t border-border pt-3 lg:mt-6">
          <ActionForm action={setShowPendingSections.bind(null, !showPending)}>
            <button
              type="submit"
              className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-[13px] text-muted-foreground transition-colors duration-300 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 lg:px-4"
            >
              <HoverIcon name={showPending ? "eye-off" : "eye"} size={14} className="shrink-0" />
              {showPending ? "Ocultar en preparación" : "Mostrar en preparación"}
            </button>
          </ActionForm>
        </IconHoverArea>
      </div>
    </nav>
  )
}

function NavItem({ item, active }: { item: AdminNavItem; active: boolean }) {
  return (
    <li>
      <IconHoverArea>
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] transition-colors duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring/40 lg:px-4",
            active
              ? "bg-foreground/[0.045] font-semibold text-foreground"
              : "text-foreground/75 hover:bg-foreground/[0.03] hover:text-foreground"
          )}
        >
          {active && (
            <motion.span
              layoutId="admin-nav-line"
              aria-hidden
              className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-brand-green-strong"
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
            />
          )}
          <HoverIcon name={item.icon} size={18} className={cn("shrink-0", active && "text-brand-green-strong")} />
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {item.label}
            {"pending" in item && (
              <span className="block text-xs font-normal text-muted-foreground">En preparación</span>
            )}
          </span>
        </Link>
      </IconHoverArea>
    </li>
  )
}
