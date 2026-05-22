# Panini FIFA World Cup 2026

Repositorio monorepo del tracker personal para el álbum **Panini FIFA World Cup 2026** (993 láminas: 979 Panini + 14 Coca-Cola).

## 📁 Contenido

| Ruta | Descripción |
|---|---|
| [app/](app/) | Aplicación web Nuxt 4 + PWA. Ver [app/README.md](app/README.md) para setup completo. |
| [panini_wc2026_stickers.json](panini_wc2026_stickers.json) | Catálogo completo de las 979 láminas Panini. |
| [cocacola_panini_wc2026.json](cocacola_panini_wc2026.json) | Catálogo de las 14 láminas Coca-Cola. |
| `panini-2026-*.json` | Credenciales de la service account de Google Cloud (⚠️ **no commitear**, incluido en `.gitignore`). |

## 🚀 Inicio rápido

```bash
cd app
pnpm install
pnpm dev
```

Detalle completo de configuración (Google Sheets API, variables de entorno, inicialización) en [app/README.md](app/README.md).
