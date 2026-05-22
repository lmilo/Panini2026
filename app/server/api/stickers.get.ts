import { getCatalog, getCollection, initializeCollection, type StickerWithStatus } from '../utils/sheets'

export default defineEventHandler(async (): Promise<StickerWithStatus[]> => {
  const [catalog, collection] = await Promise.all([getCatalog(), getCollection()])

  // If collection is empty, initialize it from the catalog
  if (collection.length === 0) {
    await initializeCollection(catalog)
  }

  const collectionMap = new Map(collection.map(e => [e.id, e]))

  return catalog.map(sticker => {
    const entry = collectionMap.get(sticker.id)
    return {
      ...sticker,
      tengo: entry?.tengo ?? false,
      repetidas: entry?.repetidas ?? 0,
    }
  })
})
