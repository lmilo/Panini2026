# Panini FIFA World Cup 2026

Album tracker personal. 993 láminas (979 Panini + 14 Coca-Cola). Marca las que tienes, registra repetidas y exporta CSV de faltantes/repetidas. Google Sheets actúa como base de datos.

## Setup

### 1. Configurar Google Cloud

1. Ve a [console.cloud.google.com](https://console.cloud.google.com) y crea un proyecto nuevo (ej: `panini-2026`)
2. En el menú lateral: **APIs y servicios → Biblioteca** → busca **Google Sheets API** → habilítala
3. En el menú lateral: **APIs y servicios → Credenciales** → **Crear credenciales → Cuenta de servicio**
   - Dale un nombre (ej: `panini-service`)
   - En la pestaña **Claves** de la service account: **Agregar clave → Crear clave nueva → JSON** → se descarga automáticamente
4. Del JSON descargado, copia:
   - `client_email` → será `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → será `GOOGLE_PRIVATE_KEY`

### 2. Crear el Google Spreadsheet

1. Ve a [sheets.google.com](https://sheets.google.com) y crea un nuevo spreadsheet (nombre libre, ej: `Panini 2026`)
2. Renombra la **Hoja1** a `catalogo`
3. Agrega una segunda hoja y nómbrala `coleccion`
4. Deja ambas hojas **completamente vacías** — el endpoint `/api/init` las llena automáticamente
5. Copia el ID de la URL: `https://docs.google.com/spreadsheets/d/**ESTE_ID**/edit`
6. **Comparte** el spreadsheet con el `client_email` de la service account con permisos de **Editor**

### 3. Variables de entorno

Copia `.env.example` a `.env` y completa los valores:

```bash
cp .env.example .env
```

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=panini-service@panini-2026.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SPREADSHEET_ID=1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms
```

> **Importante:** La `GOOGLE_PRIVATE_KEY` debe estar entre comillas dobles y con los saltos de línea como `\n`.

### 4. Instalar y correr

```bash
pnpm install
pnpm dev
```

### 5. Inicializar Google Sheets (solo la primera vez)

Con el servidor corriendo, ejecuta este comando para cargar las 993 láminas en Google Sheets:

```bash
curl -X POST http://localhost:3000/api/init
```

Respuesta esperada: `{"ok":true,"total":993}`

Esto escribe los headers y datos en las hojas `catalogo` (993 láminas) y `coleccion` (todas en FALSE/0). **Solo se necesita hacer una vez.**

## Uso

- **Click en una lámina** → marca como "tengo" (verde)
- **Botones +/-** → registra cuántas repetidas tienes (naranja)
- **Filtro por sección** → muestra solo el país/categoría seleccionada
- **Toggle Grid/Tabla** → cambia la vista
- **Exportar faltantes** → descarga CSV con láminas que no tienes
- **Exportar repetidas** → descarga CSV con láminas con repetidas > 0

## Desarrollo

```bash
pnpm dev      # servidor en http://localhost:3000
pnpm build    # build de producción
pnpm preview  # preview del build
