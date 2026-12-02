# Catálogo, Calculadora y Dashboard en MongoDB Atlas — `@pablomiguelarte`

Sitio minimalista tipo galería contemporánea con **analíticas de visitas, países, orígenes y consultas de coleccionistas** conectadas a tu base de datos gratuita **MongoDB Atlas (512 MB)**.

## Archivos del proyecto
- `index.html`, `styles.css`, `app.js`, `catalog-data.js`, `images/`: Catálogo público para tu bio de Instagram.
- `dashboard.html` y `dashboard.js`: Panel privado (`/dashboard`) con datos de visitas, países (EE. UU., España, etc.), origen (`instagram`, `direct`, etc.), obras más vistas, consultas recibidas, uso de tus 512 MB y cambio rápido de `Available` ↔ `Sold` / precios USD.
- `pricing-calculator.html`: Calculadora privada de precios según la fórmula de **Magnus Resch**.
- `api/`: Funciones serverless ligeras para conectar de forma segura con MongoDB Atlas (`_db.js`, `track.js`, `inquire.js`, `artworks.js`, `dashboard.js`).

---

## Cómo publicarlo GRATIS con MongoDB Atlas + Vercel (5 minutos)

> El navegador por sí solo no puede conectarse directo a MongoDB Atlas de forma segura (expondría tu contraseña). Con **Vercel (plan Hobby gratis)** el catálogo se sirve estático y `/api/*` habla de forma privada con tu base de datos de 512 MB.

### Paso 1: Prepara tu MongoDB Atlas (512 MB gratis)
1. En MongoDB Atlas ve a **Network Access** → **Add IP Address** → elige **Allow Access from Anywhere (`0.0.0.0/0`)** (necesario porque Vercel usa IPs dinámicas).
2. Ve a **Database** → **Connect** → **Drivers** y copia tu **Connection String**, por ejemplo:
   `mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

### Paso 2: Sube la carpeta a GitHub y conecta Vercel (Gratis)
1. Crea un repositorio privado o público en GitHub y sube esta carpeta con `git` (o desde GitHub Desktop / web).
2. Entra en [vercel.com](https://vercel.com) con tu cuenta de GitHub → **Add New Project** → selecciona el repositorio.
3. En **Environment Variables** añade estas 3 variables:
   - `MONGODB_URI`: tu cadena de conexión de MongoDB Atlas.
   - `MONGODB_DB`: `pablomiguelarte`
   - `ADMIN_PASSWORD`: la contraseña que quieras usar para entrar a `/dashboard`.
4. Pulsa **Deploy**.

### Paso 3: Entra a tu Dashboard
1. Abre `https://tu-proyecto.vercel.app/dashboard`
2. Introduce tu `ADMIN_PASSWORD`.
3. Pulsa **"Importar obras de catalog-data.js a MongoDB"** una sola vez si quieres gestionar precios y estado `Sold/Available` directamente desde el dashboard sin volver a tocar código.

---

## Cómo se cuidan tus 512 MB en Atlas
- Las **imágenes NO se guardan en MongoDB** (se sirven como archivos estáticos desde `images/`).
- Las visitas se guardan **agregadas por día** (`daily_stats`), ocupando pocos kilobytes al mes.
- El registro auxiliar de visitantes únicos diarios (`daily_visitors`) tiene un **índice TTL automático de 90 días** para no llenar nunca los 512 MB.
- El propio dashboard te muestra en tiempo real cuántos **MB de 512 MB** llevas usados.
