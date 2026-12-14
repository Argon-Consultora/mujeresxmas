import type { IconName } from "@/components/icons/hover-icon"
import { JOIN_LABEL } from "@/config/navigation"

// Textos e imágenes de la home, separados del diseño. Son provisorios: se reemplazan acá cuando esté
// el contenido definitivo, sin tocar los componentes. Las fotos están en public/images/home y su
// origen en docs/IMAGENES-PEXELS.md.

// Lo marcado como ejemplo (cursos, notas, voces y eventos de abajo) solo se ve en desarrollo, o con
// SHOW_SAMPLE_CONTENT=true. En producción cada sección muestra datos reales o no aparece.
export const SHOW_SAMPLES = process.env.NODE_ENV === "development" || process.env.SHOW_SAMPLE_CONTENT === "true"

// Título y descripción del inicio para buscadores y al compartir el link
export const HOME_SEO = {
  title: "Mujeres x Más | Comunidad de mujeres emprendedoras",
  description:
    "Comunidad de mujeres emprendedoras de Argentina: formación, bienestar, networking y tu tienda online con Kiero. Más de 14.000 mujeres ya son parte. Empezá gratis.",
}

export const HOME_HERO = {
  // Aviso de arriba: lleva a Kiero, la tienda online
  noticeTag: "Nuevo",
  notice: "Hacete miembro y tené tu tienda online gratis",
  hand: "Nuevos tiempos, más posibilidades",
  titleStart: "No caminás sola.",
  titleHighlight: "Crecemos con vos",
  description:
    "La comunidad que ya conocés da un paso más: un espacio para formarte, cuidarte y hacer red, con acompañamiento real en cada etapa.",
  checks: ["Empezás gratis", "Cancelás cuando quieras"],
  // Cifra destacada debajo de la bajada
  community: { value: 14000, prefix: "+", text: "mujeres ya son parte de la comunidad" },
  secondaryCta: "Conocé los pilares",
  chips: ["Desarrollo", "Bienestar", "Conexión"],
  ribbonTop: ["Desarrollo", "Bienestar", "Conexión", "Crecemos juntas", "#HoyTambiénSoyMás"],
  ribbonBottom: ["Cursos", "Encuentros", "Tienda online", "Red de proveedoras", "Comunidad"],
  avatarsText: "Acá hay lugar para vos",
}

export const HOME_SECTION_IDS = {
  pillars: "pilares",
  plans: "planes",
  inside: "adentro",
  courses: "cursos",
  notes: "notas",
  products: "productos",
  events: "eventos",
}

// La comunidad en números. La cantidad de países figura distinta en el diseño de la clienta (3 y 4):
// se confirma con ella.
export const HOME_IMPACT = {
  label: "La comunidad en números",
  stats: [
    { value: 14000, prefix: "+", label: "mujeres capacitadas" },
    { value: 28, prefix: "+", label: "localidades alcanzadas" },
    { value: 4, prefix: "", label: "países donde estamos" },
  ],
  hand: "Y esto recién empieza.",
}

export const HOME_PILLARS = {
  eyebrow: "Tres pilares",
  title: "Todo lo que necesitás,",
  titleHighlight: "en tres pilares",
  hand: "soluciones reales, no promesas",
  description: "Se sostienen entre sí y crecen con tu membresía. Entrá a cada uno para ver qué incluye.",
  forYouLabel: "Es para vos si",
  linkLabel: "Conocé",
}

export const HOME_MOMENTS = {
  eyebrow: "Con vos en cada etapa",
  title: "¿En qué momento",
  titleHighlight: "estás hoy?",
  description:
    "Sin fórmulas mágicas ni pura teoría: soluciones concretas para lo que te pasa hoy, fáciles de aplicar y sin grandes inversiones.",
  items: [
    {
      icon: "trending-up",
      title: "Crecimiento",
      text: "Hacer crecer tu carrera sin perderte a vos misma en el camino.",
    },
    {
      icon: "compass",
      title: "Reinvención 40+",
      text: "Un nuevo comienzo, con formación real y una red que te sostiene.",
    },
    {
      icon: "cpu",
      title: "Nuevas tecnologías",
      text: "Digitalización e inteligencia artificial aplicadas a tu vida y a tu negocio.",
    },
    {
      icon: "rocket",
      title: "Proyecto propio",
      text: "Un negocio que quiere escalar o un capítulo nuevo que elegiste vos.",
    },
  ],
} satisfies { items: { icon: IconName; title: string; text: string }[] } & Record<string, unknown>

// Ser miembro tiene valor: qué te llevás con la membresía desde el primer día
export const HOME_VALUE = {
  eyebrow: "Ser miembro tiene valor",
  title: "No somos una comunidad de dichos,",
  titleHighlight: "sino de hechos",
  description: "Por eso, con tu membresía ya tenés impacto desde el primer día.",
  items: [
    {
      icon: "layout-panel-top",
      title: "Tu tienda online",
      text: "Kiero, gratis con el plan Crecer: vendés desde tus redes, cobrás online y enviás con Paq.ar.",
      partners: true,
      link: { label: "Conocé Kiero" },
    },
    {
      icon: "graduation-cap",
      title: "Un curso para sacarle el jugo",
      text: "Aprendés a usar tu tienda y a vender más, paso a paso y a tu ritmo.",
      partners: false,
    },
  ],
  cta: "Quiero ser miembro",
} satisfies {
  items: { icon: IconName; title: string; text: string; partners: boolean; link?: { label: string } }[]
} & Record<string, unknown>

// Los planes salen del admin; acá van los textos que los rodean y los beneficios
export const HOME_PLANS = {
  eyebrow: "Membresía",
  title: "Elegí la membresía",
  titleHighlight: "para tu momento",
  description: "No todas necesitamos lo mismo. Empezá sin costo y cambiá cuando quieras, sin permanencia.",
  moreCta: JOIN_LABEL,
}

export const HOME_STEPS = {
  // Foto de fondo de la franja (va con un velo oscuro encima)
  image: "/images/home/socias-cafe.jpg",
  eyebrow: "Cómo empezar",
  title: "Tu camino,",
  titleHighlight: "paso a paso",
  // Infografía: cada paso con un dato corto arriba del título
  items: [
    {
      icon: "user-plus",
      tag: "1 minuto",
      title: "Creá tu cuenta",
      text: "Te registrás gratis con tu correo y ya sos parte del plan Inicio.",
    },
    {
      icon: "trending-up",
      tag: "Sin permanencia",
      title: "Pasate a Crecer",
      text: "Elegí la membresía cuando quieras y cancelás cuando quieras.",
    },
    {
      icon: "layout-panel-top",
      tag: "Gratis con Crecer",
      title: "Activá tu tienda",
      text: "Cargás tus productos en Kiero y compartís tu link en redes.",
    },
    {
      icon: "graduation-cap",
      tag: "A tu ritmo",
      title: "Hacé tu primer curso",
      text: "Aprendés a sacarle el jugo a tu tienda y a tu negocio.",
    },
  ],
} satisfies { items: { icon: IconName; tag: string; title: string; text: string }[] } & Record<string, unknown>

export const HOME_EVOLUTION = {
  eyebrow: "Nuestra historia",
  title: "De Mujeres por Más a",
  titleHighlight: "Mujeres x Más",
  hand: "seguimos siendo nosotras",
  items: [
    { title: "La misma calidez", text: "Cercanía y palabras simples, sin promesas vacías." },
    { title: "El mismo propósito", text: "Acompañar a mujeres reales, en momentos reales, con respuestas reales." },
    { title: "Más alcance", text: "Un campus nuevo, tres pilares y una membresía para llegar más lejos." },
  ],
}

export const HOME_INSIDE = { title: "Lo que vas a encontrar", titleHighlight: "adentro" }

export const HOME_PATHS = {
  courses: {
    icon: "graduation-cap",
    title: "Aprender",
    text: "Cursos para dar el primer paso",
    image: "/images/home/formacion-casa.jpg",
  },
  notes: {
    icon: "book-text",
    title: "Leer",
    text: "Notas y guías para tu proyecto",
    image: "/images/home/tecnologia-oficina.jpg",
  },
  products: {
    icon: "rocket",
    title: "Crecer",
    text: "Productos que te acompañan",
    image: "/images/home/equipo-trabajo.jpg",
  },
  events: {
    icon: "calendar-days",
    title: "Encontrarnos",
    text: "Charlas y encuentros de la comunidad",
    image: "/images/home/colegas-charla.jpg",
  },
} satisfies Record<string, { icon: IconName; title: string; text: string; image: string }>

export const HOME_COURSES = {
  title: "Cursos para",
  titleHighlight: "empezar hoy",
  description: "A tu ritmo, con contenidos simples y prácticos.",
  topics: ["Tecnología e IA", "Comunicación y marketing", "Emprendimiento", "Finanzas", "Formaciones gratuitas"],
  cta: JOIN_LABEL,
  samples: [
    {
      title: "Tu primer negocio online",
      text: "De la idea a la primera venta, paso a paso.",
      meta: "Gratis · 6 clases",
      image: "/images/home/formacion-casa.jpg",
    },
    {
      title: "Redes que venden",
      text: "Contenido simple para atraer a tus clientas.",
      meta: "Gratis · 4 clases",
      image: "/images/home/marketing.jpg",
    },
    {
      title: "Ordená tus números",
      text: "Ingresos, gastos y precios sin vueltas.",
      meta: "Gratis · 5 clases",
      image: "/images/home/finanzas.jpg",
    },
  ],
}

export const HOME_NOTES = {
  title: "Para leer",
  titleHighlight: "con un mate",
  description: "Ideas y experiencias para seguir creciendo.",
  cta: "Ver todas las notas",
  samples: [
    {
      title: "Cómo usar la IA en tu emprendimiento sin ser experta",
      text: "Tres herramientas para ganar tiempo esta semana.",
      meta: "5 min de lectura",
      image: "/images/home/tecnologia-oficina.jpg",
    },
    {
      title: "Del Instagram a la tienda propia",
      text: "Qué mirar antes de dar el salto.",
      meta: "4 min de lectura",
      image: "/images/home/emprendedora-cocina.jpg",
    },
    {
      title: "Ponerle precio a lo que hacés",
      text: "Una guía para dejar de cobrar de menos.",
      meta: "6 min de lectura",
      image: "/images/home/taller-costura.jpg",
    },
  ],
}

export const HOME_PRODUCT = {
  tag: "Producto",
  title: "Kiero",
  description: "De vender por redes a tener tu tienda online. Te acompañamos en cada paso.",
  cta: "Conocé Kiero",
  image: "/images/home/taller-costura.jpg",
  imageAlt: "Emprendedora cosiendo prendas en su taller",
  // Franja de Kiero en el inicio
  home: {
    eyebrow: "Un producto de Mujeres x Más",
    titleStart: "De vender por redes a",
    titleHighlight: "tu tienda online.",
    description:
      "Kiero es la app de e-commerce de la comunidad: cargás tus productos, compartís tu tienda y recibís pedidos y pagos desde el celular. Te acompañamos paso a paso.",
    benefits: [
      { icon: "link", title: "Link y QR", text: "Compartí tu tienda en redes o en tu local." },
      { icon: "truck", title: "Envío o retiro", text: "Tus clientas eligen cómo recibir." },
      { icon: "wallet", title: "Cobros online", text: "Con los medios de pago que actives." },
    ] satisfies { icon: IconName; title: string; text: string }[],
    secondaryCta: JOIN_LABEL,
  },
}

export const HOME_STATEMENT = {
  text: "No llegamos hasta acá de la nada. Llegamos caminando juntas.",
  highlightWords: ["juntas."],
}

export const HOME_VOICES = {
  kicker: "Comunidad",
  title: "Lo cuentan",
  titleHighlight: "ellas",
  samples: [
    {
      quote: "Por primera vez sentí que no estaba haciendo todo esto sola.",
      name: "Lucía G.",
      detail: "Tienda de ropa",
      image: "/images/home/emprendedora-cocina.jpg",
    },
    {
      quote: "Con lo que aprendí ordené mis números y subí los precios sin miedo.",
      name: "Marina P.",
      detail: "Pastelería",
      image: "/images/home/florista-taller.jpg",
    },
    {
      quote: "Conocí a otras emprendedoras y hoy trabajamos juntas.",
      name: "Sol R.",
      detail: "Diseño gráfico",
      image: "/images/home/formacion-casa.jpg",
    },
    {
      quote: "Me animé a abrir mi tienda online gracias al acompañamiento.",
      name: "Carla M.",
      detail: "Cosmética natural",
      image: "/images/home/marketing.jpg",
    },
  ],
}

export const HOME_EVENTS = {
  title: "Próximos",
  titleHighlight: "encuentros",
  cta: JOIN_LABEL,
  nextLabel: "El próximo",
  samples: [
    { title: "Café de emprendedoras", meta: "Presencial · Buenos Aires", startsAt: "2026-11-20T21:00:00.000Z" },
    { title: "Charla: vender por WhatsApp", meta: "Online", startsAt: "2026-11-26T22:00:00.000Z" },
    { title: "Taller: tu marca en una tarde", meta: "Online", startsAt: "2026-12-03T22:00:00.000Z" },
  ],
}

export const HOME_CLOSING = {
  hashtag: "#HoyTambiénSoyMás",
  title: "No caminás sola.",
  titleHighlight: "Crecemos con vos.",
  description:
    "Creá tu cuenta gratis y empezá hoy: tu tienda online, cursos, encuentros y una red de mujeres que van por más.",
  image: "/images/home/cierre-amigas.jpg",
  // Fondo del cierre, con velo negro: mosaico armado con los retratos de la comunidad
  mosaic: "/images/home/mosaico-comunidad.jpg",
}

export const HOME_CLOSING_CTA_ID = "cta-cierre"
