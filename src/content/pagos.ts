// Textos de la suscripción a un plan pago (botón de las tarjetas y página de vuelta del pago).
// Provisorios hasta que la clienta los revise.
export const PAYMENTS = {
  subscribe: "Suscribirme",
  subscribing: "Te llevamos al pago…",
  // Debajo del botón mientras Pay per TIC está en modo prueba
  testModeNote: "Modo prueba: usá una tarjeta de prueba, no se cobra dinero real.",
  // Lo que ve la persona en el formulario de Pay per TIC
  conceptDescription: "Plan {plan} de Mujeres x Más: primer mes",
  // Débito de cada mes siguiente
  monthlyConcept: "Plan {plan} de Mujeres x Más: cuota mensual",
  // Detalle del pago en la página de vuelta
  summary: {
    plan: "Plan",
    amount: "Monto",
    perMonth: "por mes",
    date: "Fecha",
    status: "Estado",
  },
  result: {
    approved: {
      status: "Aprobado",
      eyebrow: "Pago aprobado",
      title: "¡Bienvenida a",
      highlight: "{plan}!",
      text: "Tu plan ya está activo y todos sus beneficios están disponibles desde hoy.",
      cta: "Ir a mi cuenta",
    },
    pending: {
      status: "En proceso",
      eyebrow: "Pago en proceso",
      title: "Estamos esperando",
      highlight: "la confirmación",
      text: "Pay per TIC todavía no nos confirmó el pago. Si pagaste con cupón o DEBIN puede tardar un poco más. Apenas se apruebe, tu plan se activa solo.",
      cta: "Volver a mirar",
    },
    rejected: {
      status: "Rechazado",
      eyebrow: "Pago rechazado",
      title: "No pudimos",
      highlight: "cobrar el pago",
      text: "El pago no se aprobó y no se te cobró nada. Podés intentar de nuevo con otra tarjeta u otro medio de pago.",
      cta: "Intentar de nuevo",
    },
    unknown: {
      status: "",
      eyebrow: "Pago",
      title: "No encontramos",
      highlight: "ese pago",
      text: "Si pagaste y tu plan no aparece activo en unos minutos, escribinos y lo revisamos.",
      cta: "Ver los planes",
    },
  },
  secondaryCta: "Ir a mi cuenta",
  // Renovación y cancelación en Mi cuenta
  renews: "Se renueva el {date}",
  endsOn: "Cancelado: sigue activo hasta el {date}",
  cancel: {
    trigger: "Cancelar suscripción",
    title: "¿Cancelar tu suscripción?",
    text: "No se te va a cobrar más. Tu plan {plan} y todos sus beneficios siguen hasta el {date}; después pasás al plan Inicio, sin costo.",
    keep: "Mantener mi plan",
    confirm: "Sí, cancelar",
    canceling: "Cancelando…",
    nothingToCancel: "Tu plan no tiene una suscripción para cancelar.",
    failed: "No pudimos cancelar la suscripción. Volvé a intentar en unos minutos.",
  },
  // Próximos pasos después de un pago aprobado
  nextSteps: {
    title: "Qué sigue",
    items: [
      {
        icon: "mail-check",
        title: "Revisá tu correo",
        text: "Kiero te va a mandar la invitación para activar tu tienda en línea.",
      },
      {
        icon: "user",
        title: "Completá tu perfil",
        text: "Sumá tu foto y tu emprendimiento para que la comunidad te conozca.",
      },
      {
        icon: "calendar-days",
        title: "Sumate a los encuentros",
        text: "Talleres, rondas de networking y espacios de bienestar todos los meses.",
      },
    ],
  },
} as const
