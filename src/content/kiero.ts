import type { IconName } from "@/components/icons/hover-icon"
import { HOME_PRODUCT } from "@/content/home"

// Textos e imágenes de la página de Kiero, separados del diseño. Son provisorios hasta tener el
// contenido definitivo de la clienta. Las funciones salen del diseño de la app, que todavía está en
// proceso: si alguna cambia, se actualiza acá.
export const KIERO_PAGE = {
  eyebrow: "Un producto de Mujeres x Más",
  title: HOME_PRODUCT.title,
  description:
    "Tu tienda online para vender desde tus redes: catálogo, pedidos y cobros en un mismo lugar. Te acompañamos en cada paso.",
  cta: { guest: "Quiero mi tienda", member: "Activar mi tienda" },
  // Recuadro de precio debajo del botón (y en la franja del inicio): Kiero sin membresía contra el
  // plan Crecer, cuyo precio sale del panel
  priceCallout: {
    without: "Sin membresía",
    withPlan: "Con el plan Crecer",
    included: "Kiero incluida",
    includedFallback: "A partir del plan Crecer, Kiero viene incluida",
    savings: "Ahorrás {monto} por mes",
    perMonth: "/mes",
    planId: "crecimiento",
  },
  highlights: ["Link y QR para compartir", "Envío o retiro", "Cobros online"],

  // Precio: Kiero sola contra los planes que la incluyen (sus precios y beneficios salen del admin)
  pricing: {
    eyebrow: "Precio",
    title: "Con tu membresía, Kiero",
    highlight: "te sale menos",
    description:
      "Si comprás Kiero sin ser socia de Mujeres x Más, cuesta {kiero} por mes. A partir del plan Crecer ya viene incluida en tu membresía y pagás menos que por Kiero sola.",
    standalone: {
      name: "Kiero sin membresía",
      text: "Solo la tienda online, sin ser socia ni los beneficios de la comunidad.",
      features: ["Tu tienda online en Kiero"],
    },
    perMonth: "/mes",
    included: "Kiero incluida",
    featured: "Más elegido",
    savings: "Ahorrás {monto} por mes",
    planCta: "Quiero este plan",
    memberCta: "Activar mi tienda",
    unavailable: "A confirmar",
    // Planes que incluyen Kiero, en el orden en que se muestran (id de la tabla plans)
    planIds: ["crecimiento", "impulso"],
    featuredPlanId: "crecimiento",
  },

  featuresEyebrow: "La app",
  featuresTitle: "Todo lo que tu tienda",
  featuresHighlight: "necesita",
  featuresDescription:
    "Lo que ven tus clientas cuando entran a tu tienda, pensado para comprar fácil desde el celular.",
  features: [
    {
      key: "catalog",
      icon: "layout-grid",
      title: "Tu catálogo, ordenado",
      text: "Categorías, buscador y aviso de sin stock para que nadie pida lo que no hay.",
    },
    {
      key: "offers",
      icon: "badge-percent",
      title: "Ofertas y combos",
      text: "Armá descuentos y combos, con los días en que valen.",
    },
    {
      key: "delivery",
      icon: "truck",
      title: "Envío o retiro",
      text: "Tus clientas eligen cómo reciben su pedido.",
    },
    {
      key: "schedule",
      icon: "calendar-days",
      title: "Pedidos programados",
      text: "Pueden encargar hoy para otro día y horario.",
    },
    {
      key: "orders",
      icon: "clock",
      title: "Cada pedido, a la vista",
      text: "Recibido, en preparación o entregado: el estado se ve en todo momento.",
    },
    {
      key: "payments",
      icon: "wallet",
      title: "Cobros online",
      text: "Pagan con los medios de pago que actives en tu tienda.",
    },
  ] satisfies { key: string; icon: IconName; title: string; text: string }[],

  flowTitle: "Así compran",
  flowHighlight: "tus clientas",
  flow: [
    { icon: "link", title: "Entran por tu link", text: "Desde tu bio, un mensaje o el QR de tu local." },
    {
      icon: "cart",
      title: "Arman su pedido",
      text: "Buscan en el catálogo y suman al carrito, con notas si hace falta.",
    },
    { icon: "truck", title: "Eligen cómo recibirlo", text: "Envío a domicilio o retiro, ahora o para otro día." },
    { icon: "circle-check", title: "Pagan y lo siguen", text: "Pagan online y ven en qué estado está su pedido." },
  ] satisfies { icon: IconName; title: string; text: string }[],

  stepsTitle: "Paso a paso,",
  stepsHighlight: "con vos",
  steps: [
    {
      icon: "message-circle",
      title: "Vender por redes",
      text: "Partimos de lo que ya estás haciendo.",
      image: "/images/home/marketing.jpg",
    },
    {
      icon: "rocket",
      title: "Armar tu tienda",
      text: "Damos el salto a tu tienda online.",
      image: "/images/home/florista-taller.jpg",
    },
    {
      icon: "trending-up",
      title: "Seguir creciendo",
      text: "Te acompañamos en cada paso.",
      image: "/images/home/socias-cafe.jpg",
    },
  ] satisfies { icon: IconName; title: string; text: string; image: string }[],
  closingHand: "tu tienda en el bolsillo",
  closingTitle: "¿Arrancamos",
  closingHighlight: "juntas?",
}

export type OrderStatusKey = "received" | "preparing" | "delivered" | "scheduled"

// Maqueta ilustrativa de la app (inicio y página de Kiero): nombres, precios y pedidos son de ejemplo.
export const KIERO_APP = {
  note: "tu tienda en el bolsillo",
  tabs: [
    { icon: "home", label: "Inicio" },
    { icon: "layout-grid", label: "Catálogo" },
    { icon: "cart", label: "Carrito" },
    { icon: "user", label: "Cuenta" },
  ] satisfies { icon: IconName; label: string }[],
  store: {
    name: "Tu marca",
    mode: "Retiro en el local",
    search: "Buscar productos",
    categories: ["Ofertas", "Ropa", "Deco"],
    add: "Agregar",
    soldOut: "Sin stock",
    products: [
      {
        name: "Cartera Terra",
        price: "$38.900",
        oldPrice: "$48.600",
        discount: "-20%",
        image: "/images/home/productos/cartera.jpg",
      },
      { name: "Camisa Lunares", price: "$24.500", image: "/images/home/productos/camisa.jpg" },
      { name: "Florero Pampa", price: "$15.200", image: "/images/home/productos/florero.jpg", soldOut: true },
      { name: "Colección Otoño", price: "$29.900", image: "/images/home/productos/perchero.jpg" },
    ] satisfies {
      name: string
      price: string
      image: string
      oldPrice?: string
      discount?: string
      soldOut?: boolean
    }[],
  },
  statuses: {
    received: "Recibido",
    preparing: "En preparación",
    delivered: "Entregado",
    scheduled: "Programado",
  } satisfies Record<OrderStatusKey, string>,
  orders: {
    title: "Tus pedidos",
    items: [
      { id: "Pedido #101", item: "Cartera Terra", price: "$38.900", status: "received" },
      { id: "Pedido #102", item: "Camisa Lunares", price: "$24.500", status: "preparing" },
      { id: "Pedido #103", item: "Florero Pampa", price: "$15.200", status: "delivered" },
      {
        id: "Pedido #104",
        item: "Colección Otoño",
        price: "$29.900",
        status: "scheduled",
        note: "Para el miércoles, 10:30 h",
      },
    ] satisfies { id: string; item: string; price: string; status: OrderStatusKey; note?: string }[],
    cta: "Ver catálogo",
  },
  delivery: {
    title: "¿Cómo querés recibir tu pedido?",
    options: [
      { icon: "truck", title: "Envío a domicilio", text: "Te lo llevamos" },
      { icon: "box", title: "Retiro en el local", text: "Lo pasás a buscar" },
    ] satisfies { icon: IconName; title: string; text: string }[],
  },
  combo: { name: "Combo otoño", text: "Camisa + Cartera", price: "$42.000", oldPrice: "$63.400", tag: "-33%" },
  schedule: { date: "Miércoles 2 de diciembre", time: "10:30 h" },
  push: { app: "Kiero", time: "ahora", title: "¡Nuevo pedido!", text: "Cartera Terra · $38.900" },
  paid: { title: "Pago recibido", text: "Pedido #102 · $24.500" },
  share: { title: "Link y QR", text: "Compartí tu tienda en tu bio o en tu local." },
}
