"use client"

import { createContext, useContext, useEffect, useRef, useState } from "react"

import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { BadgeAlertIcon } from "@/components/icons/badge-alert"
import { BadgePercentIcon } from "@/components/icons/badge-percent"
import { BellIcon } from "@/components/icons/bell"
import { BoldIcon } from "@/components/icons/bold"
import { BookTextIcon } from "@/components/icons/book-text"
import { BoxIcon } from "@/components/icons/box"
import { CalendarDaysIcon } from "@/components/icons/calendar-days"
import { CartIcon } from "@/components/icons/cart"
import { ChartLineIcon } from "@/components/icons/chart-line"
import { CheckIcon } from "@/components/icons/check"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { CheckCheckIcon } from "@/components/icons/check-check"
import { CircleCheckIcon } from "@/components/icons/circle-check"
import { ClockIcon } from "@/components/icons/clock"
import { CompassIcon } from "@/components/icons/compass"
import { CopyIcon } from "@/components/icons/copy"
import { CpuIcon } from "@/components/icons/cpu"
import { DownloadIcon } from "@/components/icons/download"
import { EyeIcon } from "@/components/icons/eye"
import { EyeOffIcon } from "@/components/icons/eye-off"
import { FileTextIcon } from "@/components/icons/file-text"
import { GraduationCapIcon } from "@/components/icons/graduation-cap"
import { HeartHandshakeIcon } from "@/components/icons/heart-handshake"
import { HomeIcon } from "@/components/icons/home"
import { ItalicIcon } from "@/components/icons/italic"
import { LayoutGridIcon } from "@/components/icons/layout-grid"
import { LayoutPanelTopIcon } from "@/components/icons/layout-panel-top"
import { LinkIcon } from "@/components/icons/link"
import { LinkedinIcon } from "@/components/icons/linkedin"
import { MailCheckIcon } from "@/components/icons/mail-check"
import { MessageCircleIcon } from "@/components/icons/message-circle"
import { PlayIcon } from "@/components/icons/play"
import { PlusIcon } from "@/components/icons/plus"
import { RedoIcon } from "@/components/icons/redo"
import { RocketIcon } from "@/components/icons/rocket"
import { SendIcon } from "@/components/icons/send"
import { SearchIcon } from "@/components/icons/search"
import { SparklesIcon } from "@/components/icons/sparkles"
import { SquarePenIcon } from "@/components/icons/square-pen"
import { TrendingUpIcon } from "@/components/icons/trending-up"
import { TruckIcon } from "@/components/icons/truck"
import { UnderlineIcon } from "@/components/icons/underline"
import { UndoIcon } from "@/components/icons/undo"
import { UploadIcon } from "@/components/icons/upload"
import { UserIcon } from "@/components/icons/user"
import { UserPlusIcon } from "@/components/icons/user-plus"
import { UsersRoundIcon } from "@/components/icons/users-round"
import { WalletIcon } from "@/components/icons/wallet"
import { XIcon } from "@/components/icons/x"
import { cn } from "@/lib/utils"

type AnimatedIconHandle = { startAnimation: () => void; stopAnimation: () => void }

// Íconos de Lucide Animated que se usan desde Server Components. Se eligen por nombre porque
// un componente no se puede pasar como prop del servidor al navegador.
const ICONS = {
  "arrow-left": ArrowLeftIcon,
  "arrow-right": ArrowRightIcon,
  "badge-alert": BadgeAlertIcon,
  "badge-percent": BadgePercentIcon,
  bell: BellIcon,
  bold: BoldIcon,
  "book-text": BookTextIcon,
  box: BoxIcon,
  "calendar-days": CalendarDaysIcon,
  cart: CartIcon,
  "chart-line": ChartLineIcon,
  check: CheckIcon,
  "check-check": CheckCheckIcon,
  "chevron-down": ChevronDownIcon,
  "circle-check": CircleCheckIcon,
  clock: ClockIcon,
  compass: CompassIcon,
  copy: CopyIcon,
  cpu: CpuIcon,
  download: DownloadIcon,
  eye: EyeIcon,
  "eye-off": EyeOffIcon,
  "file-text": FileTextIcon,
  "graduation-cap": GraduationCapIcon,
  "heart-handshake": HeartHandshakeIcon,
  home: HomeIcon,
  italic: ItalicIcon,
  "layout-grid": LayoutGridIcon,
  "layout-panel-top": LayoutPanelTopIcon,
  link: LinkIcon,
  linkedin: LinkedinIcon,
  "mail-check": MailCheckIcon,
  "message-circle": MessageCircleIcon,
  play: PlayIcon,
  plus: PlusIcon,
  redo: RedoIcon,
  rocket: RocketIcon,
  search: SearchIcon,
  send: SendIcon,
  sparkles: SparklesIcon,
  "square-pen": SquarePenIcon,
  "trending-up": TrendingUpIcon,
  truck: TruckIcon,
  underline: UnderlineIcon,
  undo: UndoIcon,
  upload: UploadIcon,
  user: UserIcon,
  "user-plus": UserPlusIcon,
  "users-round": UsersRoundIcon,
  wallet: WalletIcon,
  x: XIcon,
}

export type IconName = keyof typeof ICONS

type Registry = Set<React.RefObject<AnimatedIconHandle | null>>
const AreaContext = createContext<Registry | null>(null)

// Zona (tarjeta, botón, link) que anima todos los HoverIcon de adentro al pasar el mouse o
// al recibir foco. Sin zona, cada ícono se anima al pasar sobre él.
export function IconHoverArea({ className, children, ...props }: React.ComponentProps<"div">) {
  // Conjunto estable de íconos registrados (se crea una sola vez)
  const [registry] = useState<Registry>(() => new Set())
  const run = (action: keyof AnimatedIconHandle) => registry.forEach((ref) => ref.current?.[action]())

  return (
    <AreaContext.Provider value={registry}>
      <div
        {...props}
        className={className}
        onMouseEnter={() => run("startAnimation")}
        onMouseLeave={() => run("stopAnimation")}
        onFocus={() => run("startAnimation")}
        onBlur={() => run("stopAnimation")}
      >
        {children}
      </div>
    </AreaContext.Provider>
  )
}

type HoverIconProps = {
  name: IconName
  size?: number
  className?: string
  // Se anima una vez al aparecer (para estados de éxito: correo enviado, cuenta confirmada…)
  autoPlay?: boolean
}

export function HoverIcon({ name, size = 20, className, autoPlay = false }: HoverIconProps) {
  const Icon = ICONS[name]
  const ref = useRef<AnimatedIconHandle>(null)
  const registry = useContext(AreaContext)

  useEffect(() => {
    if (!registry) return
    registry.add(ref)
    return () => {
      registry.delete(ref)
    }
  }, [registry])

  useEffect(() => {
    if (!autoPlay) return
    const timer = setTimeout(() => ref.current?.startAnimation(), 350)
    return () => clearTimeout(timer)
  }, [autoPlay])

  // Dentro de una zona, el ícono no escucha el mouse por su cuenta: lo anima la zona
  return <Icon ref={ref} size={size} className={cn("shrink-0", registry && "pointer-events-none", className)} />
}
