import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { CommunityToolView } from "@/components/tools/community-tool-view"
import { ROUTES } from "@/config/navigation"
import { getCommunityTool } from "@/lib/community-tools"
import { cn } from "@/lib/utils"

type Props = PageProps<"/comunidad/herramientas/[slug]">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = await getCommunityTool((await params).slug)
  return { title: tool?.title ?? "Herramienta no encontrada", robots: { index: false } }
}

export default function CommunityToolPage({ params }: Props) {
  return (
    <main className="relative isolate flex flex-1 flex-col overflow-x-clip">
      <Suspense fallback={<ToolSkeleton />}>
        <CommunityTool params={params} />
      </Suspense>
    </main>
  )
}

async function CommunityTool({ params }: { params: Props["params"] }) {
  const tool = await getCommunityTool((await params).slug)
  if (!tool) notFound()
  return (
    <CommunityToolView
      tool={tool}
      back={
        <IconHoverArea className="mb-8 w-fit lg:mb-12">
          <Link
            href={ROUTES.herramientas}
            className="flex items-center gap-2 rounded-md text-sm font-medium opacity-80 transition-opacity duration-300 outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <HoverIcon name="arrow-left" size={16} />
            Todas las herramientas
          </Link>
        </IconHoverArea>
      }
    />
  )
}

function ToolSkeleton() {
  return (
    <div aria-hidden className={cn(PAGE_WIDTH_CLASS, "flex flex-col gap-6 pt-32 pb-24")}>
      <div className="h-14 max-w-xl animate-pulse rounded-lg bg-foreground/[0.05]" />
      <div className="h-[36rem] animate-pulse rounded-xl bg-foreground/[0.04]" />
    </div>
  )
}
