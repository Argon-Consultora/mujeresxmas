import type { Metadata } from "next"
import { Suspense } from "react"

import { AdminList, AdminLoadError, AdminSection, AdminSectionSkeleton } from "@/components/admin/admin-ui"
import { ContentBadge, ContentRow } from "@/components/admin/content/content-list"
import { ShimmerLink } from "@/components/buttons/shimmer-link"
import { ROUTES } from "@/config/navigation"
import { TOOL_LIST } from "@/content/herramientas"
import { listToolsForAdmin } from "@/lib/community-tools"

export const metadata: Metadata = {
  title: "Herramientas · Administración",
  robots: { index: false },
}

// Sección Herramientas: las cargadas desde acá y, al final, las dos propias del sitio.
export default function AdminToolsPage() {
  return (
    <AdminSection
      title="Herramientas"
      description="Para el día a día de las emprendedoras. Las ven todas las socias con cuenta, desde el plan gratis."
      action={
        <ShimmerLink href={ROUTES.adminHerramientaNueva} size="md">
          Nueva herramienta
        </ShimmerLink>
      }
    >
      <Suspense fallback={<AdminSectionSkeleton />}>
        <Tools />
      </Suspense>
    </AdminSection>
  )
}

async function Tools() {
  const tools = await listToolsForAdmin()
  return (
    <div className="flex flex-col gap-4">
      {!tools && <AdminLoadError />}
      <AdminList>
        {tools?.map((tool) => (
          <ContentRow
            key={tool.id}
            href={`${ROUTES.adminHerramientas}/${tool.id}`}
            title={tool.title}
            detail={tool.kind === "link" ? "Link" : "Archivo HTML"}
            icon={tool.kind === "link" ? "link" : "file-text"}
            coverUrl={tool.coverUrl}
            badge={<ContentBadge status={tool.status} publishedAt={tool.publishedAt} />}
          />
        ))}
        {TOOL_LIST.map((tool) => (
          <ContentRow
            key={tool.id}
            href={tool.href}
            title={tool.name}
            detail="Hecha dentro del sitio: no se edita desde acá"
            icon={tool.icon}
            coverUrl={null}
            badge={<ContentBadge status="published" publishedAt={null} />}
          />
        ))}
      </AdminList>
    </div>
  )
}
