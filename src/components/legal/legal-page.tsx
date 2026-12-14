import type { Metadata } from "next"
import Link from "next/link"

import { HEADING_CLASS } from "@/components/landing/landing-ui"
import { HeroLights } from "@/components/landing/screen"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { Eyebrow } from "@/components/page-hero"
import { LEGAL_LINKS, type LegalInline, type LegalPage } from "@/content/legales"
import { cn } from "@/lib/utils"

const LINK_CLASS = "font-medium text-brand-green-strong underline underline-offset-4 hover:text-foreground"

// Metadatos de cada página legal: se indexan, con su dirección canónica
export function legalMetadata(page: LegalPage): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.href },
    openGraph: { title: page.title, description: page.description, url: page.href },
  }
}

function Inline({ runs }: { runs: LegalInline[] }) {
  return runs.map((run, index) => {
    if (typeof run === "string") return run
    if ("b" in run) return <strong key={index}>{run.b}</strong>
    const external = run.href.startsWith("http")
    return (
      <Link
        key={index}
        href={run.href}
        className={cn(LINK_CLASS, "break-words")}
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {run.a}
      </Link>
    )
  })
}

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`)
  )

// Página legal: título, fecha de la última actualización, el texto y links a las demás
export function LegalPageView({ page }: { page: LegalPage }) {
  return (
    <main className="relative isolate flex flex-1 flex-col">
      <HeroLights />
      <div className={cn(PAGE_WIDTH_CLASS, "grid gap-12 pt-32 pb-20 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16 lg:pt-36")}>
        <article className="min-w-0 max-w-3xl">
          <Eyebrow>Legales</Eyebrow>
          <h1 className={cn(HEADING_CLASS, "mt-5 text-4xl leading-[1.05] sm:text-5xl")}>{page.title}</h1>
          <p className="mt-4 text-sm text-muted-foreground">Última actualización: {formatDate(page.updated)}</p>

          <div className="mt-10 flex flex-col gap-5 text-base leading-relaxed text-pretty text-foreground/85">
            {page.blocks.map((block, index) => {
              if ("h" in block) {
                return (
                  <h2 key={index} className={cn(HEADING_CLASS, "mt-6 text-2xl text-foreground first:mt-0")}>
                    {block.h}
                  </h2>
                )
              }
              if ("ul" in block) {
                return (
                  <ul key={index} className="flex list-disc flex-col gap-2 pl-6 marker:text-brand-green-strong">
                    {block.ul.map((item, itemIndex) => (
                      <li key={itemIndex}>
                        <Inline runs={item} />
                      </li>
                    ))}
                  </ul>
                )
              }
              return (
                <p key={index}>
                  <Inline runs={block.p} />
                </p>
              )
            })}
          </div>
        </article>

        <nav aria-label="Páginas legales" className="lg:sticky lg:top-28 lg:self-start">
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Legales
          </p>
          <ul className="mt-4 flex flex-col gap-1 border-l border-foreground/10">
            {LEGAL_LINKS.map((link) => {
              const current = link.slug === page.slug
              return (
                <li key={link.slug}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "-ml-px block border-l-2 py-1.5 pl-4 text-sm transition-colors",
                      current
                        ? "border-brand-green-strong font-semibold text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {link.title}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </main>
  )
}
