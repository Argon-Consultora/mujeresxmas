export type NavLink = { href: string; label: string; children?: readonly NavLink[] }

// Links del menú principal. Para sumar una sección nueva alcanza con agregarla acá; los hijos se
// muestran como submenú (en escritorio, al pasar sobre el link; en celular, debajo).
export const MAIN_NAV: readonly NavLink[] = [
  { href: "/", label: "Inicio" },
  {
    href: "/pilares",
    label: "Pilares",
    children: [
      { href: "/pilares/desarrollo", label: "Desarrollo" },
      { href: "/pilares/bienestar", label: "Bienestar" },
      { href: "/pilares/conexion", label: "Conexión" },
    ],
  },
  { href: "/membresia", label: "Quiero ser MX+" },
  { href: "/empresas", label: "Empresas" },
]

// Llamado a la acción de todo el sitio (botón naranja del menú y del hero), con o sin sesión: abre Membresía
// desde arriba. PLANS_ANCHOR queda como ancla de las tarjetas de planes dentro de esa página.
export const JOIN_LABEL = "Sumate a MX+"
export const PLANS_ANCHOR = "planes"
export const JOIN_HREF = "/membresia"

export const ROUTES = {
  login: "/ingresar",
  registro: "/registro",
  miCuenta: "/mi-cuenta",
  // Destino del link de los correos de Supabase Auth (ver supabase/templates)
  authConfirm: "/auth/confirm",
  cuentaConfirmada: "/registro/confirmada",
  linkVencido: "/registro/link-vencido",
  recuperar: "/ingresar/recuperar",
  nuevaContrasena: "/ingresar/nueva-contrasena",
  admin: "/admin",
  adminCursos: "/admin/cursos",
  adminEventos: "/admin/eventos",
  adminNotificaciones: "/admin/notificaciones",
  adminPlanes: "/admin/planes",
  adminPagos: "/admin/pagos",
  adminEmpresas: "/admin/empresas",
  adminContactos: "/admin/contactos",
  adminBlog: "/admin/blog",
  adminBlogNueva: "/admin/blog/nueva",
  adminBlogCategorias: "/admin/blog/categorias",
  adminBienestar: "/admin/bienestar",
  adminBienestarNueva: "/admin/bienestar/nueva",
  adminHerramientas: "/admin/herramientas",
  adminHerramientaNueva: "/admin/herramientas/nueva",
  pilares: "/pilares",
  desarrollo: "/pilares/desarrollo",
  bienestar: "/pilares/bienestar",
  conexion: "/pilares/conexion",
  kiero: "/kiero",
  membresia: "/membresia",
  // Vuelta del formulario de pago de Pay per TIC
  membresiaPago: "/membresia/pago",
  empresas: "/empresas",
  sumate: "/sumate",
  baja: "/baja",
  blog: "/blog",
  // Espacio de socias, desde el plan gratis: pide sesión (ver PROTECTED_ROUTES)
  comunidad: "/comunidad",
  // Propuestas quincenales de Bienestar (video y actividad)
  propuestasBienestar: "/comunidad/bienestar",
  // Herramientas para emprender (pilar Desarrollo)
  herramientas: "/comunidad/herramientas",
  herramientaPresupuesto: "/comunidad/herramientas/presupuesto",
  herramientaGanancia: "/comunidad/herramientas/ganancia",
  // Páginas legales (mismas direcciones que en el sitio anterior)
  avisoLegal: "/aviso-legal",
  privacidad: "/politica-de-privacidad",
  cookies: "/politica-de-cookies",
  datosPersonales: "/proteccion-de-datos-personales",
  // Provisoria hasta que la clienta defina cómo se pide Kiero (función 2)
  kieroSolicitud: "/kiero/solicitud",
} as const

// Adonde Pay per TIC manda los avisos de cada pago (notification_url). Abierta a cualquiera: el
// estado se confirma siempre consultando la API.
export const PAYMENT_NOTIFICATIONS_PATH = "/api/paypertic/notificaciones"
// Tarea diaria de cobros mensuales (vercel.json)
export const BILLING_CRON_PATH = "/api/cron/cobros"

// Páginas solo para visitantes: con sesión iniciada, el proxy redirige al inicio.
export const GUEST_ONLY_ROUTES = [ROUTES.login, ROUTES.registro] as const

// Páginas privadas (incluye sus subpáginas): sin sesión, el proxy manda al login.
export const PROTECTED_ROUTES = [
  ROUTES.miCuenta,
  ROUTES.comunidad,
  ROUTES.kieroSolicitud,
  ROUTES.admin,
  ROUTES.membresiaPago,
] as const

// Secciones del panel de administración, agrupadas como se ven en la barra lateral. Para sumar una: ruta
// en ROUTES, página en src/app/admin/(panel)/<seccion>/page.tsx, ícono en
// src/components/icons/hover-icon.tsx y una línea acá.
// "pending": sección que todavía no se usa; queda oculta salvo que se active
// "Mostrar en preparación" (cookie ADMIN_PENDING_COOKIE).
export const ADMIN_NAV = [
  {
    title: "Comunidad",
    items: [
      { href: ROUTES.admin, label: "Usuarios", icon: "users-round" },
      { href: ROUTES.adminContactos, label: "Contactos", icon: "mail-check" },
      { href: ROUTES.adminEmpresas, label: "Empresas", icon: "heart-handshake" },
    ],
  },
  {
    title: "Contenido",
    items: [
      { href: ROUTES.adminBienestar, label: "Bienestar", icon: "play" },
      { href: ROUTES.adminHerramientas, label: "Herramientas", icon: "layout-grid" },
      { href: ROUTES.adminBlog, label: "Blog", icon: "file-text" },
      { href: ROUTES.adminCursos, label: "Cursos", icon: "book-text", pending: true },
      { href: ROUTES.adminEventos, label: "Eventos", icon: "calendar-days", pending: true },
    ],
  },
  {
    title: "Gestión",
    items: [
      { href: ROUTES.adminNotificaciones, label: "Notificaciones", icon: "bell" },
      { href: ROUTES.adminPlanes, label: "Planes", icon: "sparkles" },
      { href: ROUTES.adminPagos, label: "Pagos", icon: "wallet" },
    ],
  },
] as const
