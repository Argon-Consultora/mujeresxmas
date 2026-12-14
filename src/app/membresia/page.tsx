import type { Metadata } from "next"

import { MembershipPage } from "@/components/plans/membership-page"
import { MEMBERSHIP_PAGE } from "@/content/membresia"
import { ROUTES } from "@/config/navigation"

export const metadata: Metadata = {
  title: "Membresía: planes Inicio, Crecer e Impulso",
  description: MEMBERSHIP_PAGE.metaDescription,
  alternates: { canonical: ROUTES.membresia },
}

// Membresía: abierta a todo el mundo y, con sesión, marca el plan que tiene la usuaria.
// Acá se va a contratar y pagar cuando estén los cobros.
export default function Page() {
  return <MembershipPage />
}
