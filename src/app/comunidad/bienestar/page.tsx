import type { Metadata } from "next"
import { Suspense } from "react"

import { AdminEmpty } from "@/components/admin/admin-ui"
import { PageIntro, PAGE_INTRO_OVERLAP_CLASS } from "@/components/landing/screen"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { FeaturedProposalCard, ProposalCard } from "@/components/wellness/proposal-card"
import { cn } from "@/lib/utils"
import { listProposals } from "@/lib/wellness"
import { groupByMonth } from "@/lib/wellness-shared"

export const metadata: Metadata = {
  title: "Tu espacio de Bienestar",
  robots: { index: false },
}

// Todas las propuestas: la de esta quincena destacada y las anteriores ordenadas por mes.
export default function WellnessPage() {
  return (
    <main className="relative flex flex-1 flex-col">
      <PageIntro
        eyebrow="Bienestar"
        title={
          <>
            Un momento <span className="text-brand-green-strong">para vos</span>
          </>
        }
        description="Cada quincena, un video y una actividad para hacer una pausa. Quedan siempre acá, para volver cuando quieras."
      />

      <div className={cn(PAGE_WIDTH_CLASS, PAGE_INTRO_OVERLAP_CLASS, "pb-24 md:pb-32")}>
        <Suspense fallback={<div aria-hidden className="h-[28rem] animate-pulse rounded-xl bg-muted" />}>
          <Proposals />
        </Suspense>
      </div>
    </main>
  )
}

async function Proposals() {
  const proposals = await listProposals()
  if (!proposals) {
    return (
      <p className="rounded-lg bg-background px-4 py-5 text-sm text-destructive ring-1 ring-border">
        No pudimos cargar las propuestas. Volvé a intentar en un rato.
      </p>
    )
  }
  const [current, ...previous] = proposals

  return (
    <>
      {current ? (
        <FeaturedProposalCard proposal={current} />
      ) : (
        <AdminEmpty
          icon="sparkles"
          tone="pink"
          title="Muy pronto, la primera propuesta"
          text="Estamos preparando el contenido."
        />
      )}

      {previous.length > 0 && (
        <section aria-labelledby="anteriores" className="mt-20 md:mt-28">
          <h2 id="anteriores" className="font-heading text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
            Propuestas anteriores
          </h2>
          <div className="mt-8 flex flex-col gap-12 md:mt-10">
            {groupByMonth(previous).map(({ key, month, year, proposals }) => (
              <section
                key={key}
                aria-label={`${month} de ${year}`}
                className="grid grid-cols-[minmax(0,1fr)] gap-5 border-t border-border pt-6 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-8 lg:pt-8"
              >
                <h3 className="flex items-baseline gap-2 font-heading text-xl font-semibold lg:sticky lg:top-28 lg:flex-col lg:gap-0 lg:self-start">
                  <span className="first-letter:uppercase">{month}</span>
                  <span className="text-base font-normal text-muted-foreground">{year}</span>
                </h3>
                <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2 lg:gap-6">
                  {proposals.map((proposal, index) => (
                    <ProposalCard key={proposal.slug} proposal={proposal} index={index} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
