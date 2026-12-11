import { google } from 'googleapis'

// Renames section codes in the `coleccion` sheet without touching tengo/repetidas
// POST /api/migrate  body: { renames: { "OLD": "NEW" } }
export default defineEventHandler(async (event) => {
  const body = await readBody<{ renames: Record<string, string> }>(event)
  if (!body?.renames || Object.keys(body.renames).length === 0) {
    throw createError({ statusCode: 400, message: 'Body must include { renames: { OLD: NEW } }' })
  }

  const config = useRuntimeConfig()
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: config.googleServiceAccountEmail as string,
      private_key: (config.googlePrivateKey as string).replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  const sheets = google.sheets({ version: 'v4', auth })

  // Read entire catalog sheet (id + seccion)
  const catResponse = await sheets.spreadsheets.values.get({
    spreadsheetId: config.googleSpreadsheetId as string,
    range: 'catalogo!A:B',
  })
  const catRows = catResponse.data.values ?? []

  // Build map: id → new seccion
  const idToNewSeccion: Record<string, string> = {}
  for (const [id, seccion] of catRows.slice(1)) {
    idToNewSeccion[id] = seccion
  }

  // Read collection ids column
  const colResponse = await sheets.spreadsheets.values.get({
    spreadsheetId: config.googleSpreadsheetId as string,
    range: 'coleccion!A:A',
  })
  const colIds = (colResponse.data.values ?? []).map(r => r[0])

  // Nothing to do
  const oldCodes = Object.keys(body.renames)
  let migratedCount = 0

  // We don't store seccion in coleccion — the rename only affects catalogo
  // Update catalogo rows where seccion matches old codes
  const catUpdates: { range: string; values: string[][] }[] = []
  for (let i = 1; i < catRows.length; i++) {
    const row = catRows[i]
    if (!row) continue
    const seccion = String(row[1])
    if (oldCodes.includes(seccion)) {
      catUpdates.push({
        range: `catalogo!B${i + 1}`,
        values: [[body.renames[seccion] ?? seccion]],
      })
      migratedCount++
    }
  }

  if (catUpdates.length > 0) {
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: config.googleSpreadsheetId as string,
      requestBody: {
        valueInputOption: 'RAW',
        data: catUpdates.map(u => ({ range: u.range, values: u.values })),
      },
    })
  }

  return { ok: true, migratedCount, renames: body.renames }
})
