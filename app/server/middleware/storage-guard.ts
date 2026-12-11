// En modo demo (storage=local) los endpoints que escriben en Google Sheets no existen:
// así una demo pública nunca expone una hoja ajena ni acepta escrituras anónimas.
const SHEETS_ROUTES = ['/api/stickers', '/api/sticker', '/api/bulk', '/api/export', '/api/init', '/api/migrate']

export default defineEventHandler((event) => {
  if (useRuntimeConfig().public.storage !== 'local') return
  const path = event.path.split('?')[0] ?? ''
  if (SHEETS_ROUTES.some(r => path === r || path.startsWith(`${r}/`))) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }
})
