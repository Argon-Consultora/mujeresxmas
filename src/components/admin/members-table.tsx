"use client"

import { useDeferredValue, useEffect, useRef, useState } from "react"

import { SearchIcon, type SearchIconHandle } from "@/components/icons/search"
import { KieroToggle } from "@/components/admin/kiero-toggle"
import { MembersBulkActions } from "@/components/admin/members-bulk-actions"
import { IconBadge } from "@/components/icon-badge"
import { UsersRoundIcon } from "@/components/icons/users-round"
import { UserAvatar } from "@/components/site-header/user-menu"
import { useIconAnimation } from "@/hooks/use-icon-animation"
import type { AdminMember } from "@/lib/admin"
import { cn } from "@/lib/utils"

export type MemberRow = AdminMember & {
  joinedLabel: string
  lastSeenLabel: string | null
  // Estado en Kiero en palabras (null si nunca se dio de alta) y si tiene la tienda vigente
  kieroLabel: string | null
  kieroActive: boolean
}

const fullName = (m: MemberRow) => [m.firstName, m.lastName].filter(Boolean).join(" ")

function matches(member: MemberRow, query: string) {
  if (!query) return true
  return [fullName(member), member.email, member.city, member.businessName, member.phone]
    .filter(Boolean)
    .some((value) => value!.toLowerCase().includes(query))
}

function Badge({ tone = "soft", children }: { tone?: "soft" | "green" | "outline"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center rounded-md px-2.5 text-xs font-medium whitespace-nowrap",
        tone === "soft" && "bg-brand-soft text-foreground",
        tone === "green" && "h-5 bg-brand-green/20 px-2 text-brand-green-strong",
        tone === "outline" && "h-5 px-2 text-muted-foreground ring-1 ring-border"
      )}
    >
      {children}
    </span>
  )
}

function MemberBadges({ member }: { member: MemberRow }) {
  return (
    <>
      {member.isAdmin && <Badge tone="green">Admin</Badge>}
      {!member.emailConfirmed && <Badge tone="outline">Sin confirmar</Badge>}
    </>
  )
}

function Identity({ member }: { member: MemberRow }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar user={member} className="size-11 shrink-0" />
      <div className="min-w-0">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <p className="max-w-full truncate text-[15px] font-semibold">
            {fullName(member) || <span className="font-medium text-muted-foreground">Sin nombre</span>}
          </p>
          <MemberBadges member={member} />
        </div>
        <p title={member.email} className="mt-0.5 truncate text-sm text-muted-foreground">
          {member.email}
        </p>
      </div>
    </div>
  )
}

// Casilla para elegir usuarias. "mixed" = algunas de la lista elegidas (casilla de "todas").
function SelectBox({
  checked,
  onChange,
  label,
}: {
  checked: boolean | "mixed"
  onChange: (next: boolean) => void
  label: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = checked === "mixed"
  }, [checked])
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={label}
      checked={checked === true}
      onChange={(e) => onChange(e.target.checked)}
      className="size-4 shrink-0 cursor-pointer rounded accent-brand-green-strong"
    />
  )
}

// Lista de usuarias con buscador: tabla en escritorio y tarjetas en celular.
export function MembersTable({ members }: { members: MemberRow[] }) {
  const [query, setQuery] = useState("")
  const { iconRef: searchIconRef, triggerProps: searchTriggerProps } = useIconAnimation<SearchIconHandle>()
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())
  const visible = members.filter((member) => matches(member, deferredQuery))

  // Usuarias elegidas para las acciones masivas. Solo cuentan las que siguen en la lista.
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const selected = members.filter((m) => selectedIds.has(m.id))
  const visibleSelected = visible.filter((m) => selectedIds.has(m.id)).length
  const allVisible: boolean | "mixed" =
    visibleSelected === 0 ? false : visibleSelected === visible.length ? true : "mixed"

  const toggleOne = (id: string, on: boolean) =>
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  // "Todas" elige (o suelta) las que se ven con el filtro actual
  const toggleVisible = (on: boolean) =>
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const m of visible) {
        if (on) next.add(m.id)
        else next.delete(m.id)
      }
      return next
    })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label {...searchTriggerProps} className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Buscar usuarios</span>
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
            placeholder="Buscar por nombre, correo, ciudad…"
            className="h-11 w-full rounded-lg border border-border bg-background/80 pr-4 pl-10 text-sm transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 focus:border-foreground/25 focus:ring-3 focus:ring-ring/20"
          />
        </label>
        {/* El total está al lado del título; acá, cuántos quedan con la búsqueda */}
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {deferredQuery && `${visible.length} de ${members.length}`}
        </p>
      </div>

      {selected.length > 0 && (
        <MembersBulkActions
          selected={selected.map((m) => ({
            id: m.id,
            name: fullName(m),
            email: m.email,
            kieroActive: m.kieroActive,
          }))}
          onClear={() => setSelectedIds(new Set())}
        />
      )}

      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-lg border border-dashed border-border px-4 py-10 text-center">
          <IconBadge tone="pink">
            <UsersRoundIcon size={20} />
          </IconBadge>
          <p className="mt-4 font-heading text-lg font-semibold tracking-[-0.01em]">
            {members.length ? "No encontramos usuarios" : "Todavía no hay usuarios"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {members.length ? "Probá con otro nombre, correo o ciudad." : "Los registrados van a aparecer acá."}
          </p>
        </div>
      ) : (
        <>
          {/* Escritorio, desde el ancho en que entran todas las columnas al lado de la barra lateral */}
          <div className="hidden overflow-hidden rounded-lg border border-border/70 xl:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="border-b border-border/70 bg-foreground/[0.025] text-[13px] text-muted-foreground">
                <tr>
                  <th className="w-12 py-3 pr-0 pl-4">
                    <SelectBox checked={allVisible} onChange={toggleVisible} label="Elegir todos los de la lista" />
                  </th>
                  <th className="w-[31%] px-3 py-3 font-medium">Usuario</th>
                  <th className="w-[19%] px-3 py-3 font-medium">Emprendimiento</th>
                  <th className="w-[11%] px-3 py-3 font-medium">Plan</th>
                  <th className="w-[14%] px-3 py-3 font-medium">Kiero</th>
                  <th className="w-[11%] px-3 py-3 font-medium">Se sumó</th>
                  <th className="w-[14%] py-3 pr-4 pl-3 font-medium">Último ingreso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {visible.map((member) => (
                  <tr
                    key={member.id}
                    className={cn(
                      "transition-colors hover:bg-foreground/[0.02]",
                      selectedIds.has(member.id) && "bg-brand-green/[0.06] hover:bg-brand-green/[0.08]"
                    )}
                  >
                    <td className="py-4 pr-0 pl-4">
                      <SelectBox
                        checked={selectedIds.has(member.id)}
                        onChange={(on) => toggleOne(member.id, on)}
                        label={`Elegir a ${fullName(member) || member.email}`}
                      />
                    </td>
                    <td className="px-3 py-4">
                      <Identity member={member} />
                    </td>
                    <td className="px-3 py-4">
                      <p title={member.businessName ?? undefined} className="truncate">
                        {member.businessName || <span className="text-muted-foreground">—</span>}
                      </p>
                      {member.city && <p className="truncate text-sm text-muted-foreground">{member.city}</p>}
                    </td>
                    <td className="px-3 py-4">{member.planName ? <Badge>{member.planName}</Badge> : "—"}</td>
                    <td className="px-3 py-4">
                      <KieroToggle
                        userId={member.id}
                        label={member.kieroLabel}
                        active={member.kieroActive}
                        name={fullName(member)}
                        email={member.email}
                      />
                    </td>
                    <td className="px-3 py-4 text-muted-foreground tabular-nums">{member.joinedLabel}</td>
                    <td className="py-4 pr-4 pl-3 text-muted-foreground tabular-nums">{member.lastSeenLabel ?? "Nunca"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Celular y pantallas medianas */}
          <ul className={cn("grid grid-cols-[minmax(0,1fr)] gap-3 xl:hidden", visible.length > 1 && "md:grid-cols-2")}>
            <li className="flex items-center gap-3 px-4 text-sm text-muted-foreground md:col-span-full">
              <SelectBox checked={allVisible} onChange={toggleVisible} label="Elegir todos los de la lista" />
              Elegir todos
            </li>
            {visible.map((member) => (
              <li
                key={member.id}
                className={cn(
                  "rounded-lg border border-border/70 p-4",
                  selectedIds.has(member.id) && "border-brand-green/40 bg-brand-green/[0.06]"
                )}
              >
                <div className="flex items-center gap-3">
                  <SelectBox
                    checked={selectedIds.has(member.id)}
                    onChange={(on) => toggleOne(member.id, on)}
                    label={`Elegir a ${fullName(member) || member.email}`}
                  />
                  <Identity member={member} />
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3 text-sm">
                  <span className="text-muted-foreground">Plan</span>
                  {member.planName ? <Badge>{member.planName}</Badge> : "—"}
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Kiero</span>
                  <KieroToggle
                    userId={member.id}
                    label={member.kieroLabel}
                    active={member.kieroActive}
                    name={fullName(member)}
                    email={member.email}
                  />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border/60 pt-3 text-sm">
                  {member.businessName && (
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">Emprendimiento</dt>
                      <dd className="truncate">{member.businessName}</dd>
                    </div>
                  )}
                  {member.city && (
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">Ciudad</dt>
                      <dd className="truncate">{member.city}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-muted-foreground">Se sumó</dt>
                    <dd>{member.joinedLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Último ingreso</dt>
                    <dd>{member.lastSeenLabel ?? "Nunca"}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
