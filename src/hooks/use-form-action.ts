"use client"

import { useActionState, useState } from "react"

import { tryAction } from "@/lib/try-action"

type ErrorState = { status: "error"; message: string }
// Obliga a que el estado del formulario contemple el error
type WithError<State> = ErrorState extends State ? State : never

// useActionState para todos los formularios del sitio. Suma dos cosas:
// - Un envío que no se pudo completar vuelve como error del formulario, nunca como página de error.
// - Si se envía antes de que cargue la página, React lo guarda y lo manda cuando termina de cargar.
// `submitted` son los datos del último envío: React vacía los campos sin `value` al terminar, y con
// esto se vuelven a completar cuando hubo un error.
export function useFormAction<State extends { status: string }>(
  action: (prev: State, formData: FormData) => Promise<State>,
  initial: WithError<State>,
  failedMessage?: string
) {
  const [submitted, setSubmitted] = useState<FormData | null>(null)
  const [state, formAction, pending] = useActionState<State, FormData>(async (prev, formData) => {
    const next = await tryAction(
      () => action(prev as State, formData),
      (message) => ({ status: "error", message }) satisfies ErrorState as ErrorState & State,
      failedMessage
    )
    setSubmitted(next.status === "error" ? formData : null)
    return next
  }, initial as Awaited<State>)

  const submittedValue = (name: string) => submitted?.get(name)?.toString()
  return [state, formAction, pending, submittedValue] as const
}
