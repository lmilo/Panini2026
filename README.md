# 🏆 Panini FIFA World Cup 2026 — Album Tracker

App personal para gestionar mi álbum **Panini FIFA World Cup 2026**: 993 láminas en total (979 Panini + 14 Coca-Cola). Marca las que tienes, registra repetidas, simula sobres, exporta CSV de faltantes/repetidas y compáralas con otros coleccionistas. **Google Sheets actúa como base de datos** (sin servidor propio).

PWA instalable en móvil con soporte offline.

---

## ✨ Funcionalidades

- ✅ **Click en lámina** → marca como obtenida (verde).
- ➕➖ **Contador de repetidas** por lámina (naranja).
- 🔍 **Filtro por sección** (país / categoría).
- 🔀 **Vista Grid / Tabla** intercambiable.
- 🎁 **Simulador de sobres** para estimar cuántos faltan.
- 🤝 **Matches** — calcula intercambios óptimos con otros coleccionistas.
- 🏅 **Logros / Achievements** con notificaciones (toast).
- 📥 **Importación masiva** (BulkImport).
- 📤 **Exportar faltantes y repetidas** en CSV.
- 📱 **PWA** instalable, offline-first vía Workbox.

---

## 🛠️ Stack

| Capa | Tecnología |
|---|---|
| **Framework** | Nuxt 4 + Vue 3 |
| **Estado** | Pinia 3 (`@pinia/nuxt`) |
| **Estilos** | Tailwind CSS (`@nuxtjs/tailwindcss`) |
| **PWA** | `@vite-pwa/nuxt` + Workbox |
| **Datos** | Google Sheets API (`googleapis`) |
| **CSV** | `papaparse` |
| **Package manager** | **pnpm** |

---

## 📂 Estructura

```
app/
├── app/                         # frontend Nuxt
│   ├── app.vue
│   ├── pages/index.vue
│   ├── components/              # AlbumGrid, AlbumTable, StickerCard, PackSimulator,
│   │                            # MatchesStrip, AchievementsList, BulkImportModal, ...
│   ├── composables/
│   ├── stores/achievements.ts
│   ├── types/
│   └── utils/
├── server/
│   ├── api/                     # endpoints Nitro
│   │   ├── init.post.ts         # carga inicial de las 993 láminas en Sheets
│   │   ├── stickers.get.ts      # leer catálogo + colección
│   │   ├── sticker.put.ts       # actualizar una lámina
│   │   ├── bulk.put.ts          # actualización masiva
│   │   ├── matches.get.ts       # cálculo de intercambios
│   │   ├── export.get.ts        # CSV de faltantes / repetidas
│   │   └── migrate.post.ts
│   └── utils/                   # cliente de Sheets, helpers
├── public/                      # iconos PWA, assets
├── nuxt.config.ts
└── package.json
```

---

## 🚀 Setup

### 1. Configurar Google Cloud

1. Crea un proyecto en [console.cloud.google.com](https://console.cloud.google.com) (ej. `panini-2026`).
2. **APIs y servicios → Biblioteca** → habilita **Google Sheets API**.
3. **Credenciales → Crear credenciales → Cuenta de servicio**.
4. En la service account → pestaña **Claves → Agregar clave → JSON** (se descarga).
5. Del JSON copia:
   - `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → `GOOGLE_PRIVATE_KEY`

### 2. Crear el Google Spreadsheet

1. Crea un spreadsheet nuevo en [sheets.google.com](https://sheets.google.com).
2. Renombra **Hoja1** → `catalogo`.
3. Agrega una segunda hoja → `coleccion`.
4. Deja ambas hojas vacías (el endpoint `/api/init` las llena).
5. Del URL `https://docs.google.com/spreadsheets/d/__ID__/edit` copia el ID.
6. **Compárte** el spreadsheet con el `client_email` con permisos de **Editor**.

### 3. Variables de entorno

```bash
cp .env.example .env
```

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=panini-service@panini-2026.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SPREADSHEET_ID=1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms
```

> ⚠️ `GOOGLE_PRIVATE_KEY` va entre comillas dobles y con `\n` literales (no saltos de línea reales).

### 4. Instalar y correr

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

### 5. Inicializar Sheets (solo la primera vez)

Con el servidor corriendo:

```bash
curl -X POST http://localhost:3000/api/init
```

Respuesta esperada: `{"ok":true,"total":993}`

Esto rellena `catalogo` con las 993 láminas y `coleccion` con todas en FALSE/0.

---

## 📦 Scripts

```bash
pnpm dev          # dev server
pnpm build        # build de producción
pnpm preview      # previsualizar build
pnpm generate     # generación estática
```

---

## 📱 Instalar como PWA

Abre la app en móvil → menú del navegador → **"Añadir a pantalla de inicio"**. Funciona offline con la última versión cacheada.
