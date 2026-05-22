import { initializeCatalog, initializeCollection, getCollection } from '../utils/sheets'
import paniniStickers from '../../../panini_wc2026_stickers.json'
import cocaColaStickers from '../../../cocacola_panini_wc2026.json'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const force = query.force === 'true'

  const allStickers = [...paniniStickers, ...cocaColaStickers]

  // Always update catalog (safe, read-only reference data)
  await initializeCatalog(allStickers)

  // Only initialize collection if empty OR force=true is explicitly passed
  const existing = await getCollection()
  if (existing.length === 0 || force) {
    await initializeCollection(allStickers)
    return { ok: true, total: allStickers.length, collectionReset: true }
  }

  return { ok: true, total: allStickers.length, collectionReset: false, message: 'Collection already has data. Use ?force=true to reset.' }
})
