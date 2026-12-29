"use client"

import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { z } from "zod"

import { signUp, type SignUpState } from "@/app/actions/auth"
import { KeepNextLink } from "@/components/auth/keep-next-link"
import { IconBadge } from "@/components/icon-badge"
import { PasswordChecklist } from "@/components/auth/password-checklist"
import { ResendConfirmationForm } from "@/components/auth/resend-confirmation-form"
import { ShimmerSubmit } from "@/components/buttons/shimmer-submit"
import { HoverIcon } from "@/components/icons/hover-icon"
import { FormMessage } from "@/components/forms/form-message"
import { PasswordField } from "@/components/forms/password-field"
import { TextField } from "@/components/forms/text-field"
import { ROUTES } from "@/config/navigation"
import { useFormAction } from "@/hooks/use-form-action"
import { HONEYPOT_FIELD, signUpSchema } from "@/lib/validations/auth"

const ease = [0.22, 1, 0.36, 1] as const

type FieldErrors = { email?: string[]; password?: string[] }

// Formulario de registro: correo y contraseña. Valida en el navegador con el mismo esquema
// que el servidor y, al terminar, muestra el aviso para confirmar el correo.
export function SignUpForm() {
  const [state, formAction, pending] = useFormAction<SignUpState>(signUp, { status: "idle" })
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [clientErrors, setClientErrors] = useState<FieldErrors>({})
  // Estado de éxito descartado con "Usar otro correo"
  const [dismissed, setDismissed] = useState<SignUpState | null>(null)

  const serverErrors = state.status === "error" ? state.fieldErrors : undefined
  const fieldError = (field: keyof FieldErrors) => (clientErrors[field] ?? serverErrors?.[field])?.[0]

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const parsed = signUpSchema.safeParse({ email, password })
    if (!parsed.success) {
      event.preventDefault()
      setClientErrors(z.flattenError(parsed.error).fieldErrors)
      return
    }
    // Ruta a la que volver después de confirmar el correo (?next=, p. ej. desde Kiero).
    // Se lee al enviar para que la página siga siendo estática; el servidor la valida.
    const nextInput = event.currentTarget.elements.namedItem("next")
    if (nextInput instanceof HTMLInputElement) {
      nextInput.value = new URLSearchParams(window.location.search).get("next") ?? ""
    }
  }

  const success = state.status === "success" && dismissed !== state

  return (
    <AnimatePresence mode="wait" initial={false}>
      {success ? (
        <motion.div
          key="check-email"
          initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease }}
          className="flex flex-col items-center text-center"
        >
          <IconBadge size="lg" tone="green">
            <HoverIcon name="mail-check" size={24} autoPlay />
          </IconBadge>
          <h2 className="mt-5 font-heading text-2xl font-semibold tracking-[-0.01em]">Revisá tu correo</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-pretty text-muted-foreground">
            Te enviamos un link a <span className="font-medium break-all text-foreground">{state.email}</span> para
            confirmar tu cuenta. Si no lo ves en unos minutos, buscalo en spam o promociones.
          </p>
          <ResendConfirmationForm email={state.email} justSent className="mt-6 w-full" />
          <button
            type="button"
            onClick={() => {
              setDismissed(state)
              setPassword("")
            }}
            className="cursor-pointer text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Usar otro correo
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          action={formAction}
          onSubmit={handleSubmit}
          noValidate
          initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease }}
          className="flex flex-col gap-5"
        >
          {/* Campo trampa anti-bots: invisible para personas y lectores de pantalla */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              No completar
              <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>
          <input type="hidden" name="next" defaultValue="" />

          <TextField
            label="Correo"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="nombre@correo.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setClientErrors((prev) => ({ ...prev, email: undefined }))
            }}
            error={fieldError("email")}
          />

          <PasswordField
            autoComplete="new-password"
            placeholder="Creá una contraseña"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setClientErrors((prev) => ({ ...prev, password: undefined }))
            }}
            error={fieldError("password")}
            hint={<PasswordChecklist value={password} />}
          />

          <FormMessage trigger={state} message={state.status === "error" ? state.message : undefined} />

          <ShimmerSubmit pending={pending} pendingLabel="Creando tu cuenta…" className="mt-1 w-full">
            Crear mi cuenta
          </ShimmerSubmit>

          <p className="text-center text-sm text-muted-foreground">
            ¿Ya tenés cuenta?{" "}
            <KeepNextLink
              href={ROUTES.login}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Iniciá sesión
            </KeepNextLink>
          </p>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
