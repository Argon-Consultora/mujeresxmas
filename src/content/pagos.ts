// Textos de la suscripción a un plan pago (botón de las tarjetas y página de vuelta del pago).
// Provisorios hasta que la clienta los revise.
export const PAYMENTS = {
  subscribe: "Suscribirme",
  subscribing: "Te llevamos al pago…",
  // Lo que ve la persona en el formulario de Pay per TIC
  conceptDescription: "Plan {plan} de Mujeres x Más: primer mes",
  result: {
    approved: {
      eyebrow: "Pago aprobado",
      title: "¡Ya sos parte de",
      highlight: "{plan}!",
      text: "Tu plan ya está activo. Kiero te va a mandar a tu correo la invitación para activar tu tienda.",
      cta: "Ir a mi cuenta",
    },
    pending: {
      eyebrow: "Pago en proceso",
      title: "Estamos esperando",
      highlight: "la confirmación",
      text: "Pay per TIC todavía no nos confirmó el pago. Apenas lo apruebe, tu plan se activa solo. Podés volver a mirar en unos minutos.",
      cta: "Volver a mirar",
    },
    rejected: {
      eyebrow: "Pago rechazado",
      title: "No pudimos",
      highlight: "cobrar el pago",
      text: "El pago no se aprobó y no se te cobró nada. Podés intentar de nuevo con otra tarjeta.",
      cta: "Intentar de nuevo",
    },
    unknown: {
      eyebrow: "Pago",
      title: "No encontramos",
      highlight: "ese pago",
      text: "Si pagaste y tu plan no aparece activo en unos minutos, escribinos y lo revisamos.",
      cta: "Ver los planes",
    },
  },
} as const
