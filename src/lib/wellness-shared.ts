// Propuestas de Bienestar: cada quincena, un video y su actividad. Todas usan este mismo formato.

export type WellnessPeriod = {
  year: number
  // 1 a 12
  month: number
  half: 1 | 2
}

// Bucket privado de Supabase Storage con los videos, las portadas y los PDF
export const WELLNESS_BUCKET = "bienestar"

// Lo que muestra la tarjeta de la lista
export type WellnessCardData = {
  slug: string
  title: string
  // Frase corta debajo del título
  summary: string | null
  professional: string | null
  period: WellnessPeriod
  coverUrl: string | null
  videoSeconds: number | null
  // Contenido de muestra: se marca con la etiqueta "Ejemplo"
  sample?: boolean
}

export type WellnessProposal = WellnessCardData & {
  videoUrl: string | null
  videoLabel: string | null
  activity: {
    intro: string | null
    questions: string[]
    pdfUrl: string | null
  }
}

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
]

const monthName = (month: number) => MONTHS[month - 1] ?? ""

// "Primera quincena de enero"
export const halfLabel = ({ half, month }: WellnessPeriod) =>
  `${half === 1 ? "Primera" : "Segunda"} quincena de ${monthName(month)}`

// "Primera quincena de enero de 2027"
export const periodLabel = (period: WellnessPeriod) => `${halfLabel(period)} de ${period.year}`

// "4 min 22 s"
export function durationLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const rest = Math.round(seconds % 60)
  return [minutes > 0 && `${minutes} min`, rest > 0 && `${rest} s`].filter(Boolean).join(" ")
}

const periodOrder = ({ year, month, half }: WellnessPeriod) => year * 24 + month * 2 + half

// De la más nueva a la más vieja
export const sortByPeriod = <T extends WellnessCardData>(proposals: T[]) =>
  [...proposals].sort((a, b) => periodOrder(b.period) - periodOrder(a.period))

export type WellnessMonth = {
  key: string
  month: string
  year: number
  proposals: WellnessCardData[]
}

// Agrupa por mes una lista ya ordenada
export function groupByMonth(proposals: WellnessCardData[]) {
  const months: WellnessMonth[] = []
  for (const proposal of proposals) {
    const { year, month } = proposal.period
    const key = `${year}-${month}`
    const last = months.at(-1)
    if (last?.key === key) last.proposals.push(proposal)
    else
      months.push({
        key,
        month: monthName(month),
        year,
        proposals: [proposal],
      })
  }
  return months
}
