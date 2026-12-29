import Link from "next/link"

import { PostStatusBadge } from "@/components/admin/blog/post-status-badge"
import { HoverIcon, IconHoverArea, type IconName } from "@/components/icons/hover-icon"
import { postDisplayStatus } from "@/lib/blog-shared"
import type { ContentStatus } from "@/lib/content-status"

// Fila de la lista de propuestas o de herramientas del panel: miniatura, título, detalle y estado.
export function ContentRow({
  href,
  title,
  detail,
  icon,
  coverUrl,
  badge,
}: {
  href: string
  title: string
  detail: string
  icon: IconName
  coverUrl: string | null
  badge: React.ReactNode
}) {
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <IconHoverArea>
        <Link
          href={href}
          className="group flex items-center gap-4 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <span className="relative flex aspect-video w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-foreground/[0.04] text-foreground/40 sm:w-28">
            {coverUrl ? (
              // Link firmado: no pasa por el optimizador de imágenes
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverUrl} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
            ) : (
              <HoverIcon name={icon} size={20} />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 text-[15px] font-medium [overflow-wrap:anywhere] transition-colors duration-200 group-hover:text-brand-green-strong">
              {title}
            </span>
            <span className="mt-0.5 block text-sm text-muted-foreground">{detail}</span>
            <span className="mt-2 block sm:hidden">{badge}</span>
          </span>
          <span className="max-sm:hidden">{badge}</span>
        </Link>
      </IconHoverArea>
    </li>
  )
}

export function ContentBadge({ status, publishedAt }: { status: ContentStatus; publishedAt: string | null }) {
  return <PostStatusBadge status={postDisplayStatus(status, publishedAt)} />
}
