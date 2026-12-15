import type { Metadata } from "next";
import { Caveat, Jost, Saira } from "next/font/google";
import { Suspense } from "react";

import { MotionProvider } from "@/components/motion-provider";
import { SessionHintScript } from "@/components/session/session-hint";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, SiteHeaderView } from "@/components/site-header/site-header";
import { SiteHeaderWithSession } from "@/components/site-header/site-header-with-session";
import { Toaster } from "@/components/toast/toaster";
import { SITE_URL } from "@/config/site-url";
import "./globals.css";

// Textos y botones
const jost = Jost({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Títulos y rótulos
const display = Saira({
  variable: "--font-display",
  subsets: ["latin"],
});

// Acentos manuscritos: solo palabras sueltas, hashtag o rótulos de foto
// No se precarga: aparece en pocas páginas y siempre lejos del principio. Solo el semibold, que es
// el que se usa: un archivo fijo pesa bastante menos que la versión con todos los grosores.
const script = Caveat({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "600",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mujeres x Más",
    template: "%s | Mujeres x Más",
  },
  description:
    "Comunidad de mujeres emprendedoras: formación, bienestar, networking y tu tienda online con Kiero. Empezá gratis.",
  applicationName: "Mujeres x Más",
  // Al compartir un link: la imagen sale de app/opengraph-image.jpg
  openGraph: { siteName: "Mujeres x Más", locale: "es_AR", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-AR"
      className={`${jost.variable} ${display.variable} ${script.variable} h-full antialiased`}
      // El script de sesión agrega data-session antes de que React hidrate
      suppressHydrationWarning
    >
      <head>
        <SessionHintScript />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Avisos flotantes abajo a la derecha (formularios, notificaciones nuevas) */}
        <MotionProvider>
          <Toaster>
            <Suspense
              fallback={
                <Suspense fallback={<SiteHeaderView user={null} pending pathname={null} />}>
                  <SiteHeader user={null} pending />
                </Suspense>
              }
            >
              <SiteHeaderWithSession />
            </Suspense>
            {children}
            <SiteFooter />
          </Toaster>
        </MotionProvider>
      </body>
    </html>
  );
}
