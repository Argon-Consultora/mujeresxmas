import { HEADING_CLASS } from "@/components/landing/landing-ui"
import { PAGE_WIDTH_CLASS } from "@/components/page-band"
import { ShimmerLink } from "@/components/buttons/shimmer-link"
import { ToolBackdrop } from "@/components/tools/tool-ui"
import type { ToolWithHtml } from "@/lib/community-tools"
import { cn } from "@/lib/utils"

// Página de una herramienta cargada desde el panel como archivo HTML.

// La página corre aislada (sandbox sin allow-same-origin): no puede leer la sesión ni los datos del
// sitio. Aislada tampoco tiene localStorage, y las que lo usan se cortarían: se les da uno en memoria.
const STORAGE_FALLBACK = `<script>(function(){["localStorage","sessionStorage"].forEach(function(n){var d={};var s={getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}};try{Object.defineProperty(window,n,{value:s,configurable:true})}catch(e){}})})()</script>`

function withStorage(html: string) {
  const head = /<head(\s[^>]*)?>/i
  if (head.test(html)) return html.replace(head, (tag) => tag + STORAGE_FALLBACK)
  // Sin <head>: después del doctype, para que el navegador no cambie de modo
  const doctype = /^\s*<!doctype[^>]*>/i
  return doctype.test(html) ? html.replace(doctype, (tag) => tag + STORAGE_FALLBACK) : STORAGE_FALLBACK + html
}

export function CommunityToolView({ tool, back }: { tool: ToolWithHtml; back?: React.ReactNode }) {
  return (
    <>
      <ToolBackdrop tone={tool.tone} />
      <div className={cn(PAGE_WIDTH_CLASS, "pt-24 pb-24 md:pt-28 md:pb-32")}>
        {back}
        <header className="mb-8 md:mb-10">
          {tool.accent && (
            <p className="mb-3 font-hand text-3xl leading-none font-semibold text-brand-green-strong sm:text-4xl">
              {tool.accent}
            </p>
          )}
          <h1
            className={cn(HEADING_CLASS, "max-w-4xl text-[2.6rem] leading-[1.02] [overflow-wrap:anywhere] sm:text-6xl")}
          >
            {tool.title}
          </h1>
          {tool.description && (
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-foreground/80">{tool.description}</p>
          )}
        </header>
        {tool.kind === "link" && tool.url ? (
          <ShimmerLink href={tool.url} target="_blank" rel="noopener noreferrer">
            {tool.actionLabel || "Abrir herramienta"}
          </ShimmerLink>
        ) : tool.html ? (
          <iframe
            title={tool.title}
            srcDoc={withStorage(tool.html)}
            sandbox="allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox"
            allow="clipboard-write"
            className="h-[calc(100svh-5rem)] min-h-[36rem] w-full rounded-xl bg-white shadow-[0_24px_56px_-32px_rgb(26_26_26/0.45)] ring-1 ring-foreground/[0.08]"
          />
        ) : (
          <p className="rounded-lg bg-background px-4 py-5 text-sm text-destructive ring-1 ring-border">
            No pudimos abrir esta herramienta. Volvé a intentar en un rato.
          </p>
        )}
      </div>
    </>
  )
}
