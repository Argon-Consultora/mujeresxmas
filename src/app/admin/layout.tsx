import { notFound } from "next/navigation"
import { Suspense } from "react"

import NotFound from "@/app/not-found"
import { AdminSkeleton } from "@/components/admin/admin-ui"
import { getAdminView } from "@/lib/admin"

const MAIN_CLASS = "relative flex flex-1 flex-col"

// Verifica el acceso una sola vez para todo /admin. La barra lateral y el encabezado los suma
// (panel)/layout.tsx; las vistas previas quedan afuera y ocupan toda la pantalla.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <main className={MAIN_CLASS}>
          <AdminSkeleton />
        </main>
      }
    >
      <AdminGate>{children}</AdminGate>
    </Suspense>
  )
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  const view = await getAdminView()
  // Para quien no es administradora el panel no existe
  if (!view) notFound()
  // En "Ver como usuario" se muestra la misma 404 pero sin notFound(): así, al volver a la
  // vista de admin desde esta misma URL, la página se vuelve a renderizar.
  if (view === "member") return <NotFound />

  return <main className={MAIN_CLASS}>{children}</main>
}
