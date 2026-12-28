import type { WellnessProposal } from "@/lib/wellness-shared"

// Contenido de muestra para definir el formato. En el sitio publicado lo ven solo las administradoras
// (ver src/lib/wellness.ts) y deja de verse apenas haya una propuesta publicada en la base de datos.

const EXAMPLE_SITE = "https://bienestar-mujeres-por-mas.patocafaro.chatgpt.site"

// La propuesta que pasó la clienta
const JANUARY: WellnessProposal = {
  slug: "estoy-construyendo-la-vida-que-quiero",
  title: "¿Estoy construyendo la vida que quiero?",
  summary: "Una pausa para reconocer tus deseos y elegir cómo querés vivir.",
  professional: "Lic. Pame Cafaro",
  period: { year: 2027, month: 1, half: 1 },
  coverUrl: `${EXAMPLE_SITE}/media/enero-1.jpg`,
  videoUrl: `${EXAMPLE_SITE}/media/enero-1.mp4`,
  videoSeconds: 262,
  videoLabel: "Reflexión guiada",
  activity: {
    intro: "Buscá un momento tranquilo. Escribí lo que aparezca, sin juzgarte ni buscar una respuesta perfecta.",
    questions: [
      "¿Qué estoy intentando conseguir en este momento de mi vida?",
      "¿Qué deseo experimentar a través de eso? Por ejemplo: autonomía, libertad, seguridad o tranquilidad.",
      "¿La manera en que estoy intentando conseguirlo es coherente con la vida que quiero vivir?",
      "¿Qué puedo empezar a incorporar hoy, sin esperar a alcanzar mi objetivo?",
    ],
    pdfUrl: `${EXAMPLE_SITE}/media/actividad-enero-1.pdf`,
  },
}

// Las demás repiten el video y la actividad de enero, solo para ver la lista con varias quincenas
const sample = (slug: string, title: string, period: WellnessProposal["period"], coverUrl: string) => ({
  ...JANUARY,
  slug,
  title,
  summary: "Acá va la frase corta que cuenta de qué se trata la propuesta.",
  professional: "Nombre de la profesional",
  period,
  coverUrl,
  sample: true,
})

export const WELLNESS_SAMPLES: WellnessProposal[] = [
  JANUARY,
  sample("ejemplo-1", "Título de la propuesta", { year: 2026, month: 12, half: 2 }, "/images/home/cierre-amigas.jpg"),
  sample(
    "ejemplo-2",
    "Un título más largo, para ver cómo queda en dos renglones",
    { year: 2026, month: 12, half: 1 },
    "/images/home/socias-cafe.jpg"
  ),
  sample("ejemplo-3", "Título de la propuesta", { year: 2026, month: 11, half: 2 }, "/images/home/colegas-charla.jpg"),
  sample("ejemplo-4", "Título de la propuesta", { year: 2026, month: 11, half: 1 }, "/images/home/formacion-casa.jpg"),
]
