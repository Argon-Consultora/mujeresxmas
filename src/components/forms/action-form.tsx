"use client"

import { useToast } from "@/components/toast/toaster"
import { tryAction } from "@/lib/try-action"

type ActionFormProps = Omit<React.ComponentProps<"form">, "action"> & { action: () => Promise<void> }

// Formulario de un solo botón (cerrar sesión, cambiar de vista). Si no se puede completar, avisa
// abajo a la derecha y la página queda como estaba.
export function ActionForm({ action, ...props }: ActionFormProps) {
  const { toast } = useToast()
  return (
    <form
      {...props}
      action={() =>
        tryAction(action, (message) => {
          toast({ id: "action-form", tone: "error", title: "Algo no salió bien", message })
        })
      }
    />
  )
}
