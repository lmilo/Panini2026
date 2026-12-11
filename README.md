# Álbum Mundial 2026 — tracker de láminas

Tracker personal y de código abierto para llevar la cuenta de las **993 láminas** del álbum del Mundial 2026 (979 del álbum base y 14 de la promoción de Coca-Cola): cuáles tienes, cuáles te faltan y cuáles tienes repetidas, para cambiar con amigos.

![Marcando láminas, repetidas, filtros e importación masiva](docs/demo.gif)

> **Aviso de no afiliación.** Este es un proyecto de fan, hecho por una persona. **No tiene afiliación, patrocinio ni respaldo de Panini, FIFA ni Coca-Cola.** Esos nombres son marcas de sus dueños y se mencionan solo para describir de qué álbum es el tracker. El repositorio no incluye logos ni imágenes oficiales de láminas.

## Qué resuelve

- Marcar y desmarcar láminas (desmarcar pide confirmación) y llevar la cantidad de repetidas.
- Ver el álbum por sección (selección o grupo) en cuadrícula o tabla, con progreso global.
- Filtrar por tengo, faltan o repetidas, y buscar por jugador o código (`Messi`, `MEX1`).
- Importación masiva: pega una lista de códigos y se marcan de una vez.
- Exportar faltantes y repetidas a CSV para intercambiar.
- Franja de partidos del torneo, logros y simulador de sobres.
- PWA: se instala en el celular y funciona sin conexión.

## Demo

**Demo en línea:** _pendiente de publicar_ (ver [Despliegue](#despliegue)).

La demo corre en **modo local**: tus marcas se guardan en el navegador (`localStorage`), no hay cuenta ni servidor de datos. En un servicio gratuito el primer acceso puede tardar unos segundos.

<img src="docs/movil.png" alt="Vista móvil" width="260">

## Probarlo en tu máquina

Necesitas Node 22 o superior y [pnpm](https://pnpm.io).

```bash
git clone https://github.com/lmilo/album-mundial-2026.git
cd album-mundial-2026/app
pnpm install
pnpm dev          # http://localhost:3000, en modo local, sin credenciales
```

## Almacenamiento: local frente a Google Sheets

La interfaz `AlbumStorage` (`app/app/storage/types.ts`) separa la app del lugar donde se guardan los datos. Hay dos adaptadores y se elige con `NUXT_PUBLIC_STORAGE`:

| | `local` (demo) | `sheets` (uso personal) |
|---|---|---|
| Dónde se guarda | `localStorage` del navegador | Una hoja de cálculo de Google tuya |
| Credenciales | Ninguna | Cuenta de servicio de Google |
| Sincroniza entre dispositivos | No | Sí |
| Endpoints `/api` de escritura | Responden 404 | Activos |
| Por defecto cuando | No hay `GOOGLE_SPREADSHEET_ID` | Existe `GOOGLE_SPREADSHEET_ID` |

```
Componentes ──> useAlbum ──> AlbumStorage ──┬─> localAdapter   ──> localStorage
                                            └─> remoteAdapter  ──> /api/* (Nitro) ──> Google Sheets
```

La lógica de conteo, filtros, catálogo y CSV vive en `app/app/utils/albumLogic.ts`, sin dependencias de Nuxt, y tiene pruebas.

### Conectar tu propia hoja de Google

1. En [Google Cloud](https://console.cloud.google.com) crea un proyecto y habilita la **Google Sheets API**.
2. Crea una **cuenta de servicio** y descarga su clave en JSON.
3. Crea una hoja de cálculo con dos pestañas vacías: `catalogo` y `coleccion`, y compártela como **Editor** con el correo de la cuenta de servicio.
4. Copia `app/.env.example` a `app/.env` y completa `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` (entre comillas dobles, con `\n` literales) y `GOOGLE_SPREADSHEET_ID`. Nunca subas ese archivo ni el JSON de la clave: ya están en `.gitignore`.
5. Arranca la app y, una sola vez, llena la hoja: `curl -X POST http://localhost:3000/api/init`.

> En modo `sheets` los endpoints de escritura no tienen autenticación. Úsalo en tu máquina o detrás de tu propia protección; no expongas esa instancia públicamente.

## Stack

Nuxt 4 · Vue 3 · Pinia · Tailwind CSS · `@vite-pwa/nuxt` · `googleapis` · Vitest · pnpm.

## Estructura

```
app/
  app/            interfaz (páginas, componentes, composables, storage, utils)
  server/         endpoints Nitro (Sheets, partidos) y guardia del modo local
  tests/          pruebas con Vitest
panini_wc2026_stickers.json     catálogo base (979 láminas)
cocacola_panini_wc2026.json     catálogo de la promoción (14 láminas)
docs/                           capturas del README
```

## Scripts (dentro de `app/`)

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm typecheck` | Verificación de tipos |
| `pnpm test` | Pruebas con Vitest |
| `pnpm build` | Build de producción |

La integración continua (`.github/workflows/ci.yml`) corre typecheck, pruebas y build en cada push y pull request.

## Despliegue

El repositorio trae `netlify.toml` listo para la demo: base `app`, comando `pnpm build` y `NUXT_PUBLIC_STORAGE=local`. En Netlify, importa el repositorio y no hace falta configurar nada más. Los partidos usan la clave de prueba de [TheSportsDB](https://www.thesportsdb.com); si tienes la tuya, define `SPORTSDB_API_KEY`.

## Datos

Los dos JSON de la raíz son datos de hechos: códigos de lámina, nombres de jugadores y selecciones. Se transcribieron del listado público del álbum. Las banderas y escudos de la franja de partidos se cargan en línea desde TheSportsDB y no están en este repositorio.

## Licencia

Código bajo licencia [MIT](LICENSE). Las marcas mencionadas pertenecen a sus respectivos dueños.

<details>
<summary>English summary</summary>

**World Cup 2026 sticker album tracker.** A free, open-source web app to track the 993 stickers of the 2026 World Cup album: which ones you own, which are missing and which are duplicates you can trade.

**Not affiliated** with Panini, FIFA or Coca-Cola. It is a fan project; those names are trademarks of their owners and are used only to describe the album. No official logos or sticker images are included.

- Mark and unmark stickers, track duplicates, filter, search, bulk import, CSV export.
- Installable PWA with offline support.
- **Two storage backends** behind one `AlbumStorage` interface: `local` (browser `localStorage`, no credentials, used by the public demo) and `sheets` (your own Google Sheet through a service account). Pick one with `NUXT_PUBLIC_STORAGE`.
- Stack: Nuxt 4, Vue 3, Pinia, Tailwind, Vitest, pnpm.

Quick start: `cd app && pnpm install && pnpm dev`. To use your own Google Sheet, follow the Spanish section above (service account, `catalogo` and `coleccion` tabs, `.env`, then `POST /api/init`). In `sheets` mode the write endpoints are unauthenticated, so do not expose that instance publicly.

Code is MIT licensed. The catalog JSON files are factual data (sticker codes and player names).

</details>
