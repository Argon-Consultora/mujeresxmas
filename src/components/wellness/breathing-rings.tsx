import { cn } from "@/lib/utils"

// Círculos de marca que "respiran", de afuera hacia adentro. Cada uno arranca un poco después.
// Van en degradé, más llenos de un lado, para que se vean livianos y no como un blanco de tiro.
const RINGS = [
  "inset-0 bg-linear-to-bl from-brand-soft/70 via-brand-soft/20 to-transparent ring-1 ring-brand-soft/60",
  "inset-[14%] bg-linear-to-tr from-background via-background/60 to-brand-soft/60 ring-1 ring-background",
  "inset-[29%] bg-linear-to-bl from-brand-green to-brand-green-strong shadow-[0_32px_64px_-24px_color-mix(in_srgb,var(--brand-green-strong)_60%,transparent)]",
]

// Con `label`, el círculo del centro lleva la frase manuscrita (en escritorio).
export function BreathingRings({ label = false, className }: { label?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute aspect-square", className)}>
      {RINGS.map((ring, index) => (
        <span
          key={ring}
          className={cn("absolute rounded-full motion-safe:animate-breathe", ring)}
          style={{ animationDelay: `${(RINGS.length - index) * -0.35}s` }}
        />
      ))}
      {label && (
        <span className="absolute inset-[29%] hidden items-center justify-center text-center font-hand text-4xl leading-[0.95] font-semibold text-white lg:flex xl:text-[2.75rem]">
          Un momento
          <br />
          para vos
        </span>
      )}
    </div>
  )
}
