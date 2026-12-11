import { google } from 'googleapis'

export interface Sticker {
  id: string
  seccion: string
  descripcion: string
}

export interface CollectionEntry {
  id: string
  tengo: boolean
  repetidas: number
}

export interface StickerWithStatus extends Sticker {
  tengo: boolean
  repetidas: number
}

function getSheetsClient() {
  const config = useRuntimeConfig()

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: config.googleServiceAccountEmail as string,
      private_key: (config.googlePrivateKey as string).replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  return google.sheets({ version: 'v4', auth })
}

export async function getCatalog(): Promise<Sticker[]> {
  const config = useRuntimeConfig()
  const sheets = getSheetsClient()

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: config.googleSpreadsheetId as string,
    range: 'catalogo!A2:C',
  })

  const rows = response.data.values ?? []
  return rows.map(([id, seccion, descripcion]) => ({ id, seccion, descripcion }))
}

export async function getCollection(): Promise<CollectionEntry[]> {
  const config = useRuntimeConfig()
  const sheets = getSheetsClient()

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: config.googleSpreadsheetId as string,
    range: 'coleccion!A2:C',
  })

  const rows = response.data.values ?? []
  return rows.map(([id, tengo, repetidas]) => ({
    id,
    tengo: tengo === 'TRUE' || tengo === '1', // '1' lo escribían versiones antiguas de /api/bulk
    repetidas: parseInt(repetidas ?? '0', 10),
  }))
}

export async function updateSticker(id: string, tengo: boolean, repetidas: number): Promise<void> {
  const config = useRuntimeConfig()
  const sheets = getSheetsClient()

  // Find row number for this id
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: config.googleSpreadsheetId as string,
    range: 'coleccion!A:A',
  })

  const ids = (response.data.values ?? []).map(r => r[0])
  const rowIndex = ids.indexOf(id)
  if (rowIndex === -1) throw new Error(`Sticker ${id} not found in coleccion sheet`)

  const rowNumber = rowIndex + 1 // 1-based, but row 1 is header so rowIndex 0 = row 1 (header), rowIndex 1 = row 2

  await sheets.spreadsheets.values.update({
    spreadsheetId: config.googleSpreadsheetId as string,
    range: `coleccion!B${rowNumber}:C${rowNumber}`,
    valueInputOption: 'RAW',
    requestBody: {
      values: [[tengo ? 'TRUE' : 'FALSE', repetidas.toString()]],
    },
  })
}

export async function initializeCollection(stickers: Sticker[]): Promise<void> {
  const config = useRuntimeConfig()
  const sheets = getSheetsClient()

  // Write header
  const rows = [
    ['id', 'tengo', 'repetidas'],
    ...stickers.map(s => [s.id, 'FALSE', '0']),
  ]

  await sheets.spreadsheets.values.update({
    spreadsheetId: config.googleSpreadsheetId as string,
    range: 'coleccion!A1',
    valueInputOption: 'RAW',
    requestBody: { values: rows },
  })
}

export async function initializeCatalog(stickers: Sticker[]): Promise<void> {
  const config = useRuntimeConfig()
  const sheets = getSheetsClient()

  const rows = [
    ['id', 'seccion', 'descripcion'],
    ...stickers.map(s => [s.id, s.seccion, s.descripcion]),
  ]

  await sheets.spreadsheets.values.update({
    spreadsheetId: config.googleSpreadsheetId as string,
    range: 'catalogo!A1',
    valueInputOption: 'RAW',
    requestBody: { values: rows },
  })
}
