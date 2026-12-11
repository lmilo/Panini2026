import { buildCsv, mergeCollection, type Sticker, type StickerWithStatus } from '../utils/albumLogic'
import type { AlbumStorage, BulkResult } from './types'

export const LOCAL_STORAGE_KEY = 'album-mundial-2026:v1'

type Collection = Record<string, { tengo: boolean; repetidas: number }>

/** Subconjunto de la API Storage del navegador, inyectable para testear sin DOM. */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>

function readCollection(store: KeyValueStore): Collection {
  try {
    const raw = store.getItem(LOCAL_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as { items?: Collection }
    return parsed && typeof parsed.items === 'object' && parsed.items ? parsed.items : {}
  } catch {
    // JSON corrupto o storage bloqueado: se arranca vacío en vez de romper la app
    return {}
  }
}

function writeCollection(store: KeyValueStore, items: Collection) {
  // Solo se guardan láminas con algún dato; las demás se infieren del catálogo
  const compact: Collection = {}
  for (const [id, e] of Object.entries(items)) {
    if (e.tengo || e.repetidas > 0) compact[id] = e
  }
  store.setItem(LOCAL_STORAGE_KEY, JSON.stringify({ v: 1, items: compact }))
}

export function createLocalAdapter(loadCatalog: () => Promise<Sticker[]>, store: KeyValueStore): AlbumStorage {
  let catalog: Sticker[] | null = null
  const getCatalog = async () => (catalog ??= await loadCatalog())

  async function load(): Promise<StickerWithStatus[]> {
    return mergeCollection(await getCatalog(), readCollection(store))
  }

  return {
    load,

    async setSticker(id, tengo, repetidas) {
      const items = readCollection(store)
      items[id] = { tengo, repetidas: tengo ? Math.max(0, Math.floor(repetidas)) : 0 }
      writeCollection(store, items)
    },

    async bulkMark(ids): Promise<BulkResult> {
      const known = new Set((await getCatalog()).map(s => s.id))
      const items = readCollection(store)
      const marked: string[] = []
      const notFound: string[] = []
      for (const raw of ids) {
        const id = String(raw).trim().toUpperCase()
        if (!known.has(id)) { notFound.push(id); continue }
        items[id] = { tengo: true, repetidas: items[id]?.repetidas ?? 0 }
        marked.push(id)
      }
      writeCollection(store, items)
      return { marked, notFound }
    },

    async exportCsv(type) {
      return buildCsv(type, await load())
    },
  }
}
