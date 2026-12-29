import { setMemberView } from "@/app/actions/admin"
import { AdminNav } from "@/components/admin/admin-nav"
import { ADMIN_GRID_CLASS } from "@/components/admin/admin-ui"
import { ActionForm } from "@/components/forms/action-form"
import { HoverIcon, IconHoverArea } from "@/components/icons/hover-icon"
import { Band, PAGE_WIDTH_CLASS } from "@/components/page-band"
import { BrandHighlight } from "@/components/page-hero"
import { RippleButton } from "@/components/ui/ripple-button"
import { BRAND_HEX } from "@/config/brand-effects"
import { showsPendingSections } from "@/lib/admin"
import { cn } from "@/lib/utils"

// Encabezado bajo y barra lateral, comunes a todas las secciones. El acceso lo valida ../layout.tsx.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Band
        tone="green"
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-24 pb-7 md:pt-24 md:pb-8"
      >
        <h1 className="font-heading text-3xl leading-tight font-semibold tracking-[-0.02em] sm:text-4xl">
          Panel de <BrandHighlight>la comunidad</BrandHighlight>
        </h1>
        <IconHoverArea className="w-fit">
          <ActionForm action={setMemberView.bind(null, true)}>
            <RippleButton
              type="submit"
              rippleColor={BRAND_HEX.pink}
              className="inline-flex h-11 items-center rounded-lg border-0 bg-background px-5 text-sm font-medium text-foreground transition-[background-color,box-shadow] duration-300 hover:bg-brand-soft"
            >
              <span className="flex items-center gap-2">
                <HoverIcon name="eye" size={16} />
                Ver como usuario
              </span>
            </RippleButton>
          </ActionForm>
        </IconHoverArea>
      </Band>

      <div className={cn(PAGE_WIDTH_CLASS, ADMIN_GRID_CLASS)}>
        <AdminNav showPending={await showsPendingSections()} />
        <div className="min-w-0 pt-1 pb-16 md:pb-20 lg:pt-3">{children}</div>
      </div>
    </>
  )
}
