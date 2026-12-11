import type { StickerWithStatus } from '../utils/albumLogic'

export interface BulkResult {
  marked: string[]
  notFound: string[]
}

/** Contrato común: el front no sabe si detrás hay Google Sheets o el navegador. */
export interface AlbumStorage {
  load(): Promise<StickerWithStatus[]>
  setSticker(id: string, tengo: boolean, repetidas: number): Promise<void>
  bulkMark(ids: string[]): Promise<BulkResult>
  /** CSV listo para descargar. */
  exportCsv(type: 'missing' | 'duplicates'): Promise<string>
}
