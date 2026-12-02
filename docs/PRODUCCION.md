# Pasar a producción

Lista de lo que falta para publicar el sitio en las cuentas de la clienta, con el dominio
`mujeresxmas.com`. Desde el 02/12/2026 el sitio corre en las cuentas de la clienta: Railway
(`https://mujeresxmas-staging.up.railway.app`, ver [RAILWAY.md](RAILWAY.md)) y el Supabase `mujeres-x-mas`
de su organización. Vercel quedó desconectado.

Cada punto dice **quién** lo resuelve: el equipo (programación), la clienta, o un tercero
(Kiero, Pay per TIC). Marcá cada casilla a medida que se completa.

---

## 0. Estado actual (actualizado el 30/11/2026)

El sitio está **terminado y revisado** (hoy en Railway): todas las páginas se
probaron en celular (320 y 375 px), tablet y escritorio sin desbordes, con página de error propia,
imagen para compartir en todas las páginas (`src/app/opengraph-image.jpg`), sitemap y robots.

Hoy está en **modo solo registro** (el público ve `/sumate`), con **pagos de prueba** de Pay per TIC
y el **alta automática en Kiero simulada**. Para lanzar faltan solo estos tres pasos:

### Paso 1: dominio real

1. Conectar `mujeresxmas.com` y `www.mujeresxmas.com` en Railway (servicio `web` → Settings →
   Networking → Custom Domain) y cargar los DNS que pide Railway en el proveedor del dominio (ver
   [RAILWAY.md](RAILWAY.md), punto 5). — clienta carga los DNS
2. Marcar `mujeresxmas.com` como dominio de producción. Los links absolutos (correos, sitemap, imagen
   para compartir, avisos de Pay per TIC) toman ese dominio solos (`src/config/site-url.ts`).
   Opcional: cargar `NEXT_PUBLIC_SITE_URL=https://mujeresxmas.com` para fijarlo.
3. Supabase → Authentication → URL Configuration: **Site URL** `https://mujeresxmas.com` y sumar
   `https://mujeresxmas.com/**` y `https://www.mujeresxmas.com/**` a las Redirect URLs (punto 3).
4. Cargar `SITE_MODE=abierto` en Railway para mostrar el sitio completo.
5. Volver a publicar (Deployments → Redeploy) y revisar que cargue con el dominio.

### Paso 2: pagos reales (Pay per TIC)

1. Pedir al ejecutivo de cuenta las **credenciales de producción** y resolver los temas del punto 7
   (nombre que muestra el formulario y adhesión de la tarjeta al débito mensual).
2. Reemplazar en Vercel las `PAYPERTIC_*` por las de producción y cambiar `PAYPERTIC_MODE` de
   `test` a `live`.
3. Redeploy. Desaparece el aviso de "modo prueba" de los planes y del panel.
4. Borrar los pagos de prueba (tablas `payments` y las membresías pagas de prueba).

### Paso 3: Kiero real

`KIERO_MODE=live` y la clave ya están cargados: el panel ya da de alta y de baja de verdad. El alta
y la baja **automáticas** al pagar o cancelar Crecer se activan solas cuando `PAYPERTIC_MODE=live`
(paso 2). Antes, confirmar con Kiero lo que sigue abierto del punto 8 y borrar las altas simuladas.

### Depende de la clienta (no bloquea el lanzamiento técnico)

- [ ] Términos y condiciones y política de privacidad (punto 11).
- [ ] Links de redes del pie (`SOCIAL_LINKS` en `src/config/site.ts`).
- [ ] Textos y fotos definitivos, logo original y datos entre corchetes (punto 9).
- [ ] Cuenta de analítica (GA4 o Vercel Analytics).
- [ ] Pasar las cuentas (Supabase, Vercel, GitHub) a su nombre (punto 1).

### Mejoras que quedan para después

- [ ] Protección contra bots con Cloudflare Turnstile en registro y Empresas (hoy hay campo trampa).
- [ ] Crear cursos y eventos desde el panel (sigue en "Próximamente").
- [ ] `supabase/config.toml` es la configuración local (localhost); la de producción es la del Paso 1.

---

## 1. Cuentas a nombre de la clienta

- [ ] **Supabase:** proyecto nuevo en la organización de la clienta. — clienta crea la cuenta, equipo configura
- [ ] **Vercel:** proyecto en la cuenta o el equipo de la clienta, conectado al repositorio. — clienta crea la cuenta, equipo configura
- [ ] **GitHub:** pasar el repositorio a la clienta o darle acceso de administradora. — equipo
- [ ] **Resend:** cuenta para los correos, con el dominio verificado (punto 4). — clienta crea la cuenta
- [ ] **Dominio `mujeresxmas.com`:** acceso al panel del proveedor del dominio para cargar los registros DNS. — clienta

## 2. Base de datos (Supabase de la clienta)

Las migraciones están en `supabase/migrations`. Se aplican **en orden** pegando cada archivo en el
SQL Editor, o con `supabase db push` desde una red que lo permita.

- [ ] Correr todas las migraciones, de la más vieja a la más nueva:
  1. `20261029190000_perfiles_y_membresias.sql`
  2. `20261029190100_storage_avatars.sql`
  3. `20261030120000_administradoras.sql`
  4. `20261030180000_cursos_eventos_notificaciones.sql`
  5. `20261104120000_blog.sql`
  6. `20261104180000_blog_comentarios.sql`
  7. `20261104210000_blog_busqueda_y_avisos.sql`
  8. `20261105120000_ultimas_registradas.sql`
  9. `20261105130000_planes_definitivos.sql`
  10. `20261105140000_planes_editables.sql`
  11. `20261112120000_planes_inicio_crecer.sql`
  12. `20261113120000_cuentas_kiero.sql`
  13. `20261113150000_membresias_y_empresas.sql`
  14. `20261117120000_descargas_y_correos.sql`
  15. `20261118120000_textos_editables.sql`
  16. `20261125120000_planes_correcciones.sql`
  17. `20261125130000_plan_inicio_gratis.sql`
  18. `20261125150000_blog_notas_anteriores.sql`
  19. `20261125170000_blog_notas_de_interes.sql`
  20. `20261125190000_perfil_portada.sql`
  21. `20261130120000_pagos_paypertic.sql`
  22. `20261130150000_cobros_mensuales.sql`
- [ ] **No** cargar los datos de prueba (`supabase/demo`). Ver [DATOS-DE-PRUEBA.md](DATOS-DE-PRUEBA.md).
- [ ] Dar de alta a las administradoras reales (tienen que registrarse primero). Ver [ADMINISTRADORAS.md](ADMINISTRADORAS.md). — clienta dice quiénes, equipo las carga
- [ ] Sacar la cuenta del equipo de diseño de las administradoras, si ya no hace falta.
- [ ] Revisar nombres, precios y beneficios de los planes desde `/admin/planes`. — clienta

## 3. Autenticación (Supabase → Authentication)

Todo el detalle está en [CONFIGURACION-SUPABASE-AUTH.md](CONFIGURACION-SUPABASE-AUTH.md). Resumen:

- [ ] **Site URL:** `https://mujeresxmas.com`.
- [ ] **Redirect URLs:** `https://mujeresxmas.com/**`, `https://www.mujeresxmas.com/**` y las previews del equipo de Vercel de la clienta.
- [ ] Reglas de contraseña, confirmación de correo y límites como dice el documento.
- [ ] Plantillas de **confirmación** y **recuperación** (`supabase/templates`).
- [ ] **SMTP propio** (Authentication → Emails → SMTP Settings → Enable custom SMTP). Con Hostinger:
  host `smtp.hostinger.com`, puerto `465`, usuario y contraseña de la casilla, remitente con esa misma
  casilla y nombre `Mujeres x Más`. Las plantillas se pegan en Authentication → Emails → Templates:
  "Confirm signup" con `supabase/templates/confirmacion.html` y "Reset password" con
  `supabase/templates/recuperacion.html` (asuntos en `supabase/config.toml`). Sin esto, el correo de Supabase solo llega al equipo y tiene un límite muy bajo: **el registro no funciona para el público**.

## 4. Correos (Resend)

- [ ] Verificar el dominio `mujeresxmas.com` en Resend (registros SPF, DKIM y DMARC en el DNS). — clienta carga los DNS, equipo pasa los valores
- [ ] Definir el remitente, por ejemplo `Mujeres x Más <hola@mujeresxmas.com>`. — clienta
- [x] Correo de **bienvenida** al confirmar la cuenta (función 6 del MVP): sale desde `/auth/confirm` con el proveedor de `EMAIL_PROVIDER`.
- [ ] Con el dominio verificado, cambiar `EMAIL_FROM` al remitente real: recién ahí los correos
  masivos de `/admin/contactos` y el agradecimiento de `/sumate` llegan a todas. Cada correo lleva el link de baja (`/baja`).
  Si la lista pasa de unos miles de personas, conviene pasar a Resend Broadcasts o a envíos en
  segundo plano (hoy salen en tandas de 100 dentro de la misma acción). — equipo

## 5. Vercel y dominio

- [ ] Cargar las variables de entorno de producción (punto 6).
- [ ] Conectar `mujeresxmas.com` y `www.mujeresxmas.com` (uno redirige al otro).
- [ ] Revisar que el primer deploy compile y que el sitio cargue con el dominio.

## 6. Variables de entorno

Todas están documentadas en `.env.example`. En producción:

| Variable | Valor en producción | De dónde sale |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto de la clienta | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública del proyecto | Supabase → Project Settings → API |
| `SUPABASE_SECRET_KEY` | Clave secreta (solo servidor) | Supabase → Project Settings → API |
| `RESEND_API_KEY` | Clave de Resend | Resend → API Keys |
| `EMAIL_PROVIDER` | `smtp`, `brevo` o `resend` | Equipo |
| `SMTP_HOST` / `SMTP_PORT` | `smtp.hostinger.com` y `465` | Hostinger → Correos → Configuración |
| `SMTP_USER` / `SMTP_PASSWORD` | Casilla del dominio y su contraseña (solo servidor) | Hostinger → Correos |
| `BREVO_API_KEY` | Clave de Brevo para los correos | Brevo → SMTP y API → Claves API |
| `SITE_MODE` | Vacío = solo registro (`/sumate`); `abierto` = sitio completo | Equipo, al lanzar |
| `EMAIL_FROM` | Remitente verificado | Punto 4 |
| `EMAIL_FROM_CRECER` y `SMTP_PASSWORD_CRECER` | Casilla crecer@: agradecimiento de /sumate con el ebook | Clienta |
| `EMAIL_FROM_INFO` y `SMTP_PASSWORD_INFO` | Casilla info@: envíos del panel y avisos al equipo | Clienta |
| `ADMIN_NOTIFY_EMAIL` | Casilla del equipo que recibe los avisos | Clienta |
| `NEXT_PUBLIC_SITE_URL` | Opcional: `https://mujeresxmas.com` (si falta, usa el dominio de producción de Vercel) | — |
| `SHOW_SAMPLE_CONTENT` | **Vacía** (si no, se ven cursos, notas y voces de ejemplo) | — |
| `KIERO_MODE` | `live` (ya cargado) | — |
| `KIERO_API_KEY` | Clave de la API de partners | Admin de Kiero → PartnerProgram |
| `KIERO_API_URL` | Vacía, salvo que Kiero indique otra | Kiero |
| `KIERO_INVITE_URL` | Link de invitación con `{token}`, si Kiero lo usa | Kiero |
| `PAYPERTIC_MODE` | `test` mientras se prueba; `live` para cobrar de verdad (punto 7) | — |
| `PAYPERTIC_COLLECTOR_ID` / `_USERNAME` / `_PASSWORD` / `_CLIENT_ID` / `_CLIENT_SECRET` | Credenciales de la cuenta de Pay per TIC (las de producción al pasar a `live`) | Ejecutivo de cuenta de Pay per TIC |
| `PAYPERTIC_CONCEPT_ID` | Concepto del cobro, si Pay per TIC asigna uno | Pay per TIC |
| `CRON_SECRET` | Clave larga al azar para la tarea diaria de cobros | Equipo (`openssl rand -hex 32`) |

## 7. Cobros con Pay per TIC (plan Crecer)

Está programado y publicado en **modo prueba** (`PAYPERTIC_MODE=test`): se paga con la cuenta de
prueba de Pay per TIC (solo tarjetas de prueba, no se cobra dinero real) y el alta y la baja
automáticas en Kiero se simulan. Las tarjetas de los planes y el panel (`/admin/pagos`) lo avisan.

- [x] Programar la suscripción: el primer mes se cobra al suscribirse y el plan se activa cuando se aprueba ese pago. — equipo
- [x] Recibir las notificaciones de pago y confirmar cada estado consultando la API antes de activar un plan. — equipo
- [x] Cobro mensual (tarea diaria de Vercel) y bajar el plan al cancelar o si deja de pagar. — equipo
- [ ] Resolver con el ejecutivo de cuenta: que el formulario muestre "Mujeres x Más" como entidad, cómo se adhiere la tarjeta al débito y el concepto del cobro. — clienta con Pay per TIC
- [ ] Probar todo en el entorno de prueba de Pay per TIC antes de cobrar de verdad.
- [ ] Credenciales de producción de Pay per TIC a nombre de la clienta. — clienta con Pay per TIC

**Pasar a cobros reales:**

1. Cargar en Vercel las credenciales de producción de Pay per TIC (reemplazan a las de prueba).
2. Cambiar `PAYPERTIC_MODE` de `test` a `live` y volver a publicar (redeploy).
3. Desde ese momento los pagos dan de alta y de baja en Kiero de verdad (si `KIERO_MODE=live`).
4. Borrar los pagos y suscripciones de prueba de las tablas `payments` y `memberships` antes de anunciar.

## 8. Kiero (tienda online incluida en Crecer)

La integración está publicada con `KIERO_MODE=live`: las altas y bajas desde `/admin` son reales.
Las automáticas al pagar o cancelar Crecer se simulan mientras los pagos estén en prueba y se
activan solas con `PAYPERTIC_MODE=live`.

Antes de pasar a `KIERO_MODE=live`, confirmar con Kiero:

- [ ] La **API key** del PartnerProgram de la clienta.
- [ ] Si tienen un **entorno de prueba** para probar sin crear cuentas reales.
- [ ] **Quién manda el mail de invitación**: Kiero, o el sitio arma el link con el token (`KIERO_INVITE_URL`).
- [ ] Qué **estados** devuelve la API (para mostrarlos bien en el sitio).
- [ ] Cuándo se hace efectiva la **suspensión** al dar de baja (por ejemplo, al final del mes pagado).

Después, con el equipo:

- [x] Dar de alta en Kiero automáticamente cuando se apruebe el pago de Crecer, y de baja al cancelar (se activa con `PAYPERTIC_MODE=live`).
- [ ] Borrar las altas simuladas que hayan quedado en la tabla `kiero_accounts` (las de prueba tienen un token que empieza con `prueba-`).

## 9. Contenido de la clienta

Los textos y las imágenes de hoy son provisorios (están en `src/content`).

- [ ] Textos definitivos de la home, los pilares, los planes y Kiero. — clienta
- [ ] Fotos propias para reemplazar las de Pexels (lista en [IMAGENES-PEXELS.md](IMAGENES-PEXELS.md)). — clienta
- [ ] Archivos originales del logo **mx+** y del **sello** (hoy son reconstrucciones del manual), y el favicon. — clienta
- [ ] Cargar cursos, eventos y notas reales desde el panel. Crear cursos y eventos desde el panel todavía dice "Próximamente" (función 14). — equipo programa, clienta carga
- [ ] Datos de contacto y redes del pie. — clienta
- [ ] **Textos entre corchetes** en `src/content/membresia.ts` y `src/content/empresas.ts`: `[FECHA]`,
  `[MEDIOS DE PAGO]`, `[TIPO DE FACTURA]`, `[PAÍSES]`, `[N]`, `[PRECIO]` y `[DATO]`. Buscarlos y
  reemplazarlos antes de publicar. — clienta pasa los datos, equipo los carga
- [ ] **Confirmar si la tienda online está incluida en Crecer o es un adicional** ($49.900/mes): en
  algunos textos figura como adicional y en otros como incluida. — clienta
- [ ] **Precio y fecha del plan Impulso** (hoy sin precio, se muestra como próximamente). — clienta
- [ ] **Maqueta de Kiero en el inicio**: los nombres de productos, precios y cifras de ventas son de
  ejemplo (`HOME_PRODUCT.home.app` en `src/content/home.ts`). Si hay capturas de la app real, usar
  esas pantallas o ajustar la maqueta para que se parezca. Las fotos de productos son recortes de
  fotos de Pexels (`public/images/home/productos`). — clienta pasa capturas, equipo ajusta
- [ ] **Pedidos de empresas**: hoy solo quedan en `/admin/empresas`. Definir si además tienen que
  llegar por correo y a qué dirección (necesita Resend, punto 4). — clienta define, equipo programa
- [ ] **Página de registro `/sumate` y correo de agradecimiento**: revisar los textos en
  `src/content/sumate.ts` (`SIGNUP_PAGE` y `THANK_YOU_EMAIL`). La página no está en el menú y no
  muestra header ni footer: se comparte por link. — clienta revisa, equipo ajusta

## 10. Lo que falta del MVP

Según [FUNCIONES-MVP.md](FUNCIONES-MVP.md), siguen pendientes:

- [x] **6.** Correo de bienvenida (sale por el SMTP del dominio).
- [x] **10.** Open Graph en todas las páginas; sitemap y robots toman el dominio de producción solos.
- [ ] **11.** Analítica con Google Analytics 4: visitas y registros como conversión. Necesita la cuenta de GA4 de la clienta.
- [ ] **12.** Deploy en producción (este documento).
- [ ] **14.** Crear cursos y eventos desde el panel.
- [ ] **19.** Probar el modo de movimiento reducido.
- [ ] **2.** Definir con la clienta el destino del botón de Kiero con la sesión iniciada (hoy lleva a `/kiero/solicitud`).

## 11. Legal

- [ ] Términos y condiciones, y política de privacidad (piden datos personales en el registro y van a cobrar). — clienta (con su asesoría)
- [ ] Linkearlos en el registro y en el pie. — equipo

## 12. Revisión final antes de anunciar

- [ ] Registrarse con un correo nuevo, confirmar la cuenta y recuperar la contraseña.
- [ ] Completar el perfil y subir una foto.
- [ ] Probar el panel de administración con una cuenta administradora.
- [x] Revisar el sitio en celular, tablet y escritorio (30/11/2026).
- [ ] Revisar que no se vea ningún contenido de ejemplo.
- [ ] Compartir un link en WhatsApp y redes para ver la vista previa.
