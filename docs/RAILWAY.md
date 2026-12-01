# Publicar en Railway

El proyecto ya está preparado para Railway. Se arman **dos servicios** desde el mismo repositorio:

| Servicio | Para qué | Configuración |
|---|---|---|
| `web` | El sitio | `railway.json` |
| `cobros` | Llama todos los días a la tarea de cobros mensuales | `railway.cron.json` |

Se puede armar en paralelo a Vercel y cambiar el dominio recién cuando todo esté probado.

## 1. Servicio del sitio (`web`)

1. En Railway: **New Project** → **Deploy from GitHub repo** → elegir `mujeresxmas`.
2. Renombrar el servicio a `web`.
3. **Settings → Region:** la más cercana a la base de datos (la región de Supabase se ve en Supabase → Project Settings → General).
4. **Variables:** cargar todas las de `.env.example` con los valores de producción (los mismos que tiene Vercel hoy).
   - `NEXT_PUBLIC_SITE_URL`: dejarla **sin cargar** mientras se prueba con el dominio de Railway (el sitio lo toma solo). Cargarla al conectar el dominio definitivo.
   - `SITE_MODE`: vacía para seguir en modo solo registro.
5. **Settings → Networking → Generate Domain** para tener una dirección de prueba.
6. Railway compila con `npm run build` y arranca con `npm run start` (ya está en `railway.json`). El chequeo de salud entra a `/sumate`.

> Si se cambia una variable que empieza con `NEXT_PUBLIC_`, hay que volver a desplegar: se graban al compilar.

## 2. Servicio de cobros (`cobros`)

Reemplaza el cron de `vercel.json`, que Railway no lee. Sin este servicio **no se cobran las cuotas mensuales**.

1. En el mismo proyecto: **New** → **GitHub Repo** → `mujeresxmas` otra vez. Renombrarlo a `cobros`.
2. **Settings → Config-as-code → Railway Config File:** `/railway.cron.json`.
   Con eso no compila el sitio, corre `npm run cron:cobros` todos los días a las 12:00 UTC (9:00 de Argentina) y se apaga.
3. **Variables:**
   - `SITE_URL` = `https://${{web.RAILWAY_PUBLIC_DOMAIN}}` (o el dominio definitivo, cuando esté).
   - `CRON_SECRET` = `${{web.CRON_SECRET}}` (la misma del sitio).
4. Para probarlo: en el servicio, **Deployments** → el último → **Run now**. En los logs tiene que decir `[cron-cobros] Listo`.

## 3. Supabase y Pay per TIC

- **Supabase → Authentication → URL Configuration → Redirect URLs:** agregar `https://<dominio-de-railway>/**` para probar. Al pasar el dominio definitivo, la Site URL queda en `https://mujeresxmas.com` (ver [CONFIGURACION-SUPABASE-AUTH.md](CONFIGURACION-SUPABASE-AUTH.md)).
- **Pay per TIC:** no hay que tocar nada. Las direcciones de vuelta y de avisos (`/api/paypertic/notificaciones`) salen de la dirección del sitio.

## 4. Probar antes de cambiar el dominio

En la dirección de Railway:

- [ ] `/sumate` carga y el registro manda el correo con el ebook.
- [ ] `/admin` lleva al login y, con la sesión iniciada, se ve todo el sitio.
- [ ] Crear una cuenta de prueba: llegan la confirmación y la bienvenida.
- [ ] El servicio `cobros` corre con **Run now** sin errores.

## 5. Pasar el dominio

1. En `web` → **Settings → Networking → Custom Domain**: `mujeresxmas.com` (y `www`). Railway muestra los registros DNS a cargar.
2. Cargar esos registros donde está el dominio (Hostinger) en lugar de los de Vercel. Los registros de correo (MX, SPF, DKIM) **no se tocan**.
3. Cargar `NEXT_PUBLIC_SITE_URL=https://mujeresxmas.com` en `web` y volver a desplegar.
4. En `cobros`, `SITE_URL=https://mujeresxmas.com`.
5. Repetir las pruebas del punto 4 con el dominio.
6. Recién ahí, en Vercel: quitar el dominio y pausar el proyecto, para que el cobro diario no corra dos veces.
