"use client"

import { useState, useTransition } from "react"

import { setAutoEmails } from "@/app/actions/site-settings"
import { tryAction } from "@/lib/try-action"
import { cn } from "@/lib/utils"

const AFFECTED = [
  "Agradecimiento a quien se suma desde /sumate",
  "Bienvenida al confirmar una cuenta nueva",
  "Avisos al equipo (registros, cuentas nuevas y pedidos de empresas)",
]

// Interruptor de los correos automáticos. El cambio se guarda al tocarlo; si falla, vuelve atrás.
export function AutoEmailsSwitch({ enabled }: { enabled: boolean }) {
  const [on, setOn] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function toggle() {
    const next = !on
    setOn(next)
    setError(null)
    startTransition(async () => {
      const result = await tryAction(() => setAutoEmails(next), (message) => ({ status: "error" as const, message }))
      if (result.status === "error") {
        setOn(!next)
        setError(result.message)
      }
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4 rounded-lg bg-foreground/[0.03] px-4 py-3.5">
        <div className="min-w-0">
          <p id="auto-emails-label" className="font-medium">
            {on ? "Prendidos" : "Apagados"}
          </p>
          <p className="text-sm text-muted-foreground">
            {on ? "Los correos salen solos, como siempre." : "No sale ningún correo automático hasta que los prendas."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby="auto-emails-label"
          disabled={pending}
          onClick={toggle}
          className={cn(
            "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-wait disabled:opacity-70",
            on ? "bg-brand-green-strong" : "bg-foreground/20"
          )}
        >
          <span
            aria-hidden
            className={cn(
              "inline-block size-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none",
              on ? "translate-x-6" : "translate-x-1"
            )}
          />
        </button>
      </div>

      <div>
        <p className="text-sm font-medium">Incluye</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm text-muted-foreground">
          {AFFECTED.map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-green" />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">
          Siguen saliendo siempre los correos para confirmar la cuenta y elegir contraseña nueva, y los correos que
          mandes desde acá.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
