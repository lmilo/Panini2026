import Papa from 'papaparse'
import { getCatalog, getCollection } from '../utils/sheets'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const type = query.type as string

  if (type !== 'missing' && type !== 'duplicates') {
    throw createError({ statusCode: 400, message: 'Query param type must be "missing" or "duplicates"' })
  }

  const [catalog, collection] = await Promise.all([getCatalog(), getCollection()])
  const collectionMap = new Map(collection.map(e => [e.id, e]))

  const merged = catalog.map(sticker => {
    const entry = collectionMap.get(sticker.id)
    return { ...sticker, tengo: entry?.tengo ?? false, repetidas: entry?.repetidas ?? 0 }
  })

  const filtered = type === 'missing'
    ? merged.filter(s => !s.tengo)
    : merged.filter(s => s.repetidas > 0)

  const csv = Papa.unparse(
    filtered.map(s => ({
      ID: s.id,
      Sección: s.seccion,
      Descripción: s.descripcion,
      ...(type === 'duplicates' ? { Repetidas: s.repetidas } : {}),
    })),
  )

  const filename = type === 'missing' ? 'faltantes.csv' : 'repetidas.csv'

  setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
  setHeader(event, 'Content-Disposition', `attachment; filename="${filename}"`)

  return csv
})
