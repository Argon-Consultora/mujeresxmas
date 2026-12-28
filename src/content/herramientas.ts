import type { IconName } from "@/components/icons/hover-icon"
import type { IconBadgeTone } from "@/components/icon-badge"
import { ROUTES } from "@/config/navigation"

// Herramientas para emprender. Para sumar una: su página en src/app/comunidad/herramientas, una línea
// acá y su vista en miniatura en src/components/tools/tool-card.tsx.
export type ToolId = "presupuesto" | "ganancia"

export type Tool = {
  id: ToolId
  href: string
  icon: IconName
  tone: IconBadgeTone
  // Nombre corto para la tarjeta y la pestaña del navegador
  name: string
  title: string
  // Frase corta manuscrita
  accent: string
  description: string
  action: string
}

export const TOOLS: Record<ToolId, Tool> = {
  presupuesto: {
    id: "presupuesto",
    href: ROUTES.herramientaPresupuesto,
    icon: "file-text",
    tone: "green",
    name: "Mi presupuesto",
    title: "Mi presupuesto",
    accent: "Para tu próxima clienta",
    description: "Cargá tus datos y lo que vas a entregar, y compartilo por WhatsApp o en PDF.",
    action: "Armar un presupuesto",
  },
  ganancia: {
    id: "ganancia",
    href: ROUTES.herramientaGanancia,
    icon: "trending-up",
    tone: "pink",
    name: "Cuánto ganás con cada venta",
    title: "Calculá cuánto ganás con cada venta",
    accent: "Números claros",
    description: "Restá los costos de esa venta y probá qué cambia si hacés un descuento.",
    action: "Calcular mi ganancia",
  },
}

export const TOOL_LIST = Object.values(TOOLS)

export const TOOLS_INTRO = {
  accent: "Para tu emprendimiento",
  title: "Ordená tus números.",
  highlight: "Decidí con confianza.",
  description: "Herramientas simples para el día a día de tu emprendimiento.",
  privacy: "Los cálculos se hacen en tu navegador: no guardamos lo que escribís.",
}
