"use client"

import { Dialog } from "@base-ui/react/dialog"
import { useState, useTransition } from "react"

import { setMembersKiero, type BulkKieroResult } from "@/app/actions/kiero"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { BULK_KIERO_MAX } from "@/config/kiero"
import { tryAction } from "@/lib/try-action"
import { cn } from "@/lib/utils"

export type BulkMember = { id: string; name: string; email: string; kieroActive: boolean }

type Action = "alta" | "baja"

const BUTTON_BASE =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

// Barra que aparece al elegir usuarias en la tabla: cuántas hay, el menú de acciones y la
// confirmación. Como el alta y la baja llegan a Kiero de verdad, siempre pide confirmar y muestra
// a quiénes les va a llegar y a quiénes se saltea porque ya están en ese estado.
export function MembersBulkActions({ selected, onClear }: { selected: BulkMember[]; onClear: () => void }) {
  const [action, setAction] = useState<Action | null>(null)
  const [result, setResult] = useState<Extract<BulkKieroResult, { status: "done" }> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const activate = action === "alta"
  const targets = selected.filter((m) => m.kieroActive !== activate)
  const skipped = selected.length - targets.length
  const tooMany = targets.length > BULK_KIERO_MAX

  const open = (next: Action) => {
    setResult(null)
    setError(null)
    setAction(next)
  }

  const close = () => {
    if (pending) return
    // Si se procesó algo, la selección ya cumplió su función
    if (result) onClear()
    setAction(null)
  }

  const confirm = () =>
    startTransition(async () => {
      setError(null)
      const response = await tryAction(
        () =>
          setMembersKiero(
            targets.map((m) => m.id),
            activate
          ),
        (message) => ({ status: "error" as const, message })
      )
      if (response.status === "error") setError(response.message)
      else setResult(response)
    })

  return (
    <>
      <div
        role="region"
        aria-label="Acciones con los usuarios elegidos"
        className="flex flex-wrap items-center gap-3 rounded-lg bg-brand-green/10 px-4 py-2.5"
      >
        <p className="text-sm font-medium">{plural(selected.length, "usuario elegido", "usuarios elegidos")}</p>

        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(BUTTON_BASE, "h-9 bg-background px-3 text-sm ring-1 ring-border hover:bg-foreground/[0.04]")}
          >
            Acciones
            <HoverIcon name="chevron-down" size={14} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" sideOffset={6} className="w-56 rounded-lg p-1.5">
            <DropdownMenuItem className="cursor-pointer px-2.5 py-2" onClick={() => open("alta")}>
              Dar de alta en Kiero
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer px-2.5 py-2" onClick={() => open("baja")}>
              Dar de baja en Kiero
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          type="button"
          onClick={onClear}
          className={cn(BUTTON_BASE, "ml-auto h-9 px-3 text-sm text-muted-foreground hover:text-foreground")}
        >
          Quitar selección
        </button>
      </div>

      <Dialog.Root open={action !== null} onOpenChange={(next) => !next && close()}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[60] bg-foreground/30 backdrop-blur-[3px] transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
          <Dialog.Popup className="fixed inset-x-3 top-1/2 z-[60] mx-auto flex max-h-[calc(100svh-2rem)] w-auto max-w-lg -translate-y-1/2 flex-col overflow-hidden rounded-xl bg-background shadow-[0_24px_64px_-16px_rgb(26_26_26/0.4)] transition-[opacity,transform] duration-300 ease-premium outline-none data-[ending-style]:translate-y-[calc(-50%+1rem)] data-[ending-style]:opacity-0 data-[starting-style]:translate-y-[calc(-50%+1rem)] data-[starting-style]:opacity-0 motion-reduce:transition-none">
            <header className="flex items-start justify-between gap-4 border-b border-border/70 bg-mesh-soft p-5 sm:px-6">
              <Dialog.Title className="font-heading text-xl leading-tight font-semibold tracking-[-0.01em]">
                {result ? "Listo" : activate ? "¿Dar de alta en Kiero?" : "¿Dar de baja en Kiero?"}
              </Dialog.Title>
              <IconHoverArea className="inline-flex">
                <Dialog.Close
                  aria-label="Cerrar"
                  disabled={pending}
                  className="-m-2 inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground/60 transition-colors outline-none hover:bg-foreground/[0.05] hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
                >
                  <HoverIcon name="x" size={18} />
                </Dialog.Close>
              </IconHoverArea>
            </header>

            {result ? (
              <div className="flex flex-col gap-5 overflow-y-auto p-5 sm:px-6">
                <ul className="flex flex-col gap-2 text-sm">
                  <li>
                    {activate ? "Dados de alta: " : "Dados de baja: "}
                    <strong>{result.done}</strong>
                  </li>
                  {result.skipped > 0 && (
                    <li className="text-muted-foreground">
                      Salteados (ya estaban {activate ? "de alta" : "de baja"}): {result.skipped}
                    </li>
                  )}
                </ul>
                {result.failed.length > 0 && (
                  <div role="alert" className="rounded-lg bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
                    <p className="font-medium">
                      No se pudo con {plural(result.failed.length, "correo", "correos")}. Probá de nuevo en un rato:
                    </p>
                    <ul className="mt-1.5 flex flex-col gap-0.5">
                      {result.failed.map((email) => (
                        <li key={email} className="truncate">
                          {email}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={close}
                    className={cn(BUTTON_BASE, "h-11 bg-foreground px-5 text-sm text-background hover:bg-foreground/85")}
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex min-h-0 flex-col gap-5 p-5 sm:px-6">
                <Dialog.Description className="text-sm text-muted-foreground">
                  {targets.length === 0
                    ? `Todos los elegidos ya están ${activate ? "de alta" : "de baja"} en Kiero: no hay nada para enviar.`
                    : activate
                      ? `Kiero le va a mandar la invitación a ${plural(targets.length, "persona", "personas")}.`
                      : `Le vamos a avisar a Kiero que ${targets.length === 1 ? "esta persona deje" : `estas ${targets.length} personas dejen`} de tener acceso. Después se pueden volver a dar de alta.`}
                  {skipped > 0 &&
                    targets.length > 0 &&
                    ` ${plural(skipped, "elegido ya está", "elegidos ya están")} ${activate ? "de alta" : "de baja"} y se saltea${skipped === 1 ? "" : "n"}.`}
                </Dialog.Description>

                {targets.length > 0 && (
                  <ul className="flex max-h-56 min-h-0 flex-col divide-y divide-border/60 overflow-y-auto rounded-lg bg-foreground/[0.03] px-4">
                    {targets.map((m) => (
                      <li key={m.id} className="py-2">
                        <p className="truncate text-sm font-medium">{m.name || m.email}</p>
                        {m.name && <p className="truncate text-xs text-muted-foreground">{m.email}</p>}
                      </li>
                    ))}
                  </ul>
                )}

                {tooMany && (
                  <p role="alert" className="rounded-lg bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
                    Se pueden enviar hasta {BULK_KIERO_MAX} por vez. Elegí menos usuarios.
                  </p>
                )}
                {error && !pending && (
                  <p role="alert" className="rounded-lg bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
                    {error}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Dialog.Close
                    type="button"
                    disabled={pending}
                    className={cn(BUTTON_BASE, "h-11 px-4 text-sm ring-1 ring-border hover:bg-foreground/[0.04]")}
                  >
                    Cancelar
                  </Dialog.Close>
                  <button
                    type="button"
                    onClick={confirm}
                    disabled={pending || targets.length === 0 || tooMany}
                    className={cn(
                      BUTTON_BASE,
                      "h-11 px-4 text-sm",
                      activate
                        ? "bg-brand-strong font-semibold text-white hover:bg-brand-strong/90"
                        : "bg-foreground text-background hover:bg-foreground/85"
                    )}
                  >
                    {pending
                      ? "Enviando…"
                      : activate
                        ? `Sí, dar de alta (${targets.length})`
                        : `Sí, dar de baja (${targets.length})`}
                  </button>
                </div>
              </div>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
