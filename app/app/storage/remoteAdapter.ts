import type { StickerWithStatus } from '../utils/albumLogic'
import type { AlbumStorage, BulkResult } from './types'

type Fetcher = <T>(url: string, opts?: { method?: 'PUT'; body?: unknown }) => Promise<T>

/** Habla con los endpoints /api/* de Nitro, que persisten en Google Sheets. */
export function createRemoteAdapter(fetcher: Fetcher): AlbumStorage {
  return {
    load: () => fetcher<StickerWithStatus[]>('/api/stickers'),

    async setSticker(id, tengo, repetidas) {
      await fetcher('/api/sticker', { method: 'PUT', body: { id, tengo, repetidas } })
    },

    async bulkMark(ids) {
      return fetcher<BulkResult & { ok: boolean }>('/api/bulk', { method: 'PUT', body: { ids } })
    },

    exportCsv: type => fetcher<string>(`/api/export?type=${type}`),
  }
}
