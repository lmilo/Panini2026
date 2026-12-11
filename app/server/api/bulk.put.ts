import type { H3Event } from 'h3'
import { google } from 'googleapis'

export default defineEventHandler(async (event: H3Event) => {
  const body = await readBody(event)
  const ids: string[] = (body?.ids ?? []).map((id: unknown) => String(id).trim().toUpperCase())

  if (!ids.length) {
    throw createError({ statusCode: 400, statusMessage: 'No IDs provided' })
  }

  const config = useRuntimeConfig()
  const spreadsheetId = config.googleSpreadsheetId as string

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: config.googleServiceAccountEmail as string,
      private_key: (config.googlePrivateKey as string).replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  const sheets = google.sheets({ version: 'v4', auth })

  // Fetch all IDs from collection sheet (column A)
  const idsResponse = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'coleccion!A:A',
  })
  const allIds = (idsResponse.data.values ?? []).map(r => String(r[0] ?? '').trim().toUpperCase())

  const marked: string[] = []
  const notFound: string[] = []
  const updateData: { range: string; values: string[][] }[] = []

  for (const id of ids) {
    const rowIndex = allIds.indexOf(id) // 0-based
    if (rowIndex === -1) {
      notFound.push(id)
      continue
    }
    // Row 0 = header "id", row 1+ = data. rowIndex+1 is 1-based sheet row.
    const sheetRow = rowIndex + 1
    updateData.push({ range: `coleccion!B${sheetRow}`, values: [['TRUE']] })
    marked.push(id)
  }

  if (updateData.length > 0) {
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: { valueInputOption: 'RAW', data: updateData },
    })
  }

  return { ok: true, marked, notFound }
})
