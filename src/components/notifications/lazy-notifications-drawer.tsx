"use client"

import dynamic from "next/dynamic"

// Panel de notificaciones con carga diferida: solo se usa con sesión, así las visitas sin cuenta
// no descargan su código (ni el de Base UI) al entrar.
export const LazyNotificationsDrawer = dynamic(() =>
  import("@/components/notifications/notifications-drawer").then((m) => m.NotificationsDrawer)
)
