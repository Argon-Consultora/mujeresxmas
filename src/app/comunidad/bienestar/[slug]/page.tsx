import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { ArrowLink } from "@/components/landing/landing-ui"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { ProposalCard } from "@/components/wellness/proposal-card"
import { ProposalBanner, ProposalContent } from "@/components/wellness/proposal-view"
import { ROUTES } from "@/config/navigation"
import { cn } from "@/lib/utils"
import { getProposal, listProposals } from "@/lib/wellness"

type Props = PageProps<"/comunidad/bienestar/[slug]">

const OTHERS = 3

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const proposal = await getProposal((await params).slug)
  return {
    title: proposal?.title ?? "Propuesta no encontrada",
    robots: { index: false },
  }
}

export default function WellnessProposalPage({ params }: Props) {
  return (
    <main className="relative flex flex-1 flex-col">
      <Suspense fallback={<ProposalSkeleton />}>
        <Proposal params={params} />
      </Suspense>
    </main>
  )
}

async function Proposal({ params }: { params: Props["params"] }) {
  const { slug } = await params
  const proposal = await getProposal(slug)
  if (!proposal) notFound()
  const others = ((await listProposals()) ?? []).filter((other) => other.slug !== slug).slice(0, OTHERS)

  return (
    <>
      <ProposalBanner
        proposal={proposal}
        back={
          <IconHoverArea className="mb-9 w-fit">
            <Link
              href={ROUTES.propuestasBienestar}
              className="flex items-center gap-2 rounded-md text-sm font-medium opacity-80 transition-opacity duration-300 outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              <HoverIcon name="arrow-left" size={16} />
              Todas las propuestas
            </Link>
          </IconHoverArea>
        }
      />

      <div className={cn(PAGE_WIDTH_CLASS, "relative z-10 -mt-20 pb-24 md:-mt-24 md:pb-32")}>
        <ProposalContent proposal={proposal} />

        {others.length > 0 && (
          <section aria-labelledby="otras" className="mt-20 md:mt-28">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="otras" className="font-heading text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                Más momentos para vos
              </h2>
              <ArrowLink href={ROUTES.propuestasBienestar}>Ver todas</ArrowLink>
            </div>
            <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {others.map((other, index) => (
                <ProposalCard key={other.slug} proposal={other} index={index} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}

function ProposalSkeleton() {
  return (
    <div aria-hidden className={cn(PAGE_WIDTH_CLASS, "flex flex-col gap-5 pt-32 pb-24 md:pt-40")}>
      <div className="h-7 w-56 animate-pulse rounded-md bg-foreground/[0.05]" />
      <div className="h-16 max-w-4xl animate-pulse rounded-lg bg-foreground/[0.05]" />
      <div className="mt-8 h-[28rem] animate-pulse rounded-xl bg-foreground/[0.04]" />
    </div>
  )
}
