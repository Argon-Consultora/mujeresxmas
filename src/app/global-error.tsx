"use client"

// Error en el layout raíz: reemplaza todo el documento, así que no tiene los estilos globales. Va con
// estilos propios y los colores de la marca (los mismos de BRAND_HEX en src/config/brand-effects.ts).
import { BRAND_HEX } from "@/config/brand-effects"

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es-AR">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          background: BRAND_HEX.white,
          color: BRAND_HEX.ink,
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
          textAlign: "center",
        }}
      >
        <title>Algo salió mal | Mujeres x Más</title>
        <div style={{ maxWidth: 520 }}>
          <p style={{ margin: 0, fontWeight: 600, color: BRAND_HEX.green }}>Mujeres x Más</p>
          <h1 style={{ margin: "16px 0 0", fontSize: 36, lineHeight: 1.1 }}>No pudimos cargar el sitio</h1>
          <p style={{ margin: "16px 0 0", fontSize: 18, lineHeight: 1.5, opacity: 0.7 }}>
            Puede ser un problema momentáneo. Volvé a intentar en unos segundos.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: 28,
              height: 48,
              padding: "0 24px",
              border: 0,
              borderRadius: 8,
              background: BRAND_HEX.brandStrong,
              color: BRAND_HEX.white,
              fontSize: 16,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Volver a intentar
          </button>
        </div>
      </body>
    </html>
  )
}
