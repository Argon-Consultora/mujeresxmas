// Textos de la sección Pagos del panel de administración.
export const ADMIN_PAYMENTS = {
  stats: {
    collected: "Cobrado este mes",
    active: "Suscripciones activas",
    canceling: "Cancelan al vencer",
    pending: "Pagos en proceso",
  },
  mode: {
    live: "Conectado a Pay per TIC: cobros reales",
    test: "Pay per TIC en modo prueba: solo tarjetas de prueba y Kiero simulado en los pagos",
    simulated: "Modo simulado: los pagos se aprueban solos (solo en local)",
    off: "Pagos apagados: los planes pagos muestran “Próximamente” hasta activar Pay per TIC",
  },
  subscriptions: {
    title: "Suscripciones",
    description:
      "Socias con un plan pago por el sitio. Unos días antes del vencimiento se pide el débito del mes siguiente.",
    renews: "Se renueva el {date}",
    ends: "Se cancela el {date}",
    autoDebit: "Débito automático",
    noAutoDebit: "Sin débito automático",
    perMonth: "/ mes",
    emptyTitle: "Todavía no hay suscripciones",
    emptyText: "Cuando alguien pague un plan desde el sitio, va a aparecer acá con su fecha de renovación.",
  },
  payments: {
    title: "Pagos",
    description: "Todos los cobros de Pay per TIC: el primer pago de cada plan y las cuotas mensuales.",
    search: "Buscar por nombre o correo…",
    filters: { all: "Todos", paid: "Pagados", pending: "En proceso", failed: "No pagados" },
    columns: { member: "Socia", plan: "Plan", date: "Fecha", amount: "Monto", status: "Estado" },
    kind: { first: "Primer pago", recurring: "Cuota mensual" },
    emptyTitle: "Todavía no hay pagos",
    emptyText: "Los cobros de Pay per TIC van a aparecer acá.",
    noResultsTitle: "No encontramos pagos",
    noResultsText: "Probá con otro nombre, correo o filtro.",
  },
  noName: "Sin nombre",
} as const

// Estados de Pay per TIC en palabras
export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  approved: "Aprobado",
  accredited: "Acreditado",
  pending: "En proceso",
  in_process: "En proceso",
  processing: "En proceso",
  issued: "Emitido",
  rejected: "Rechazado",
  canceled: "Cancelado",
  cancelled: "Cancelado",
  expired: "Vencido",
  error: "Error al crear",
}
