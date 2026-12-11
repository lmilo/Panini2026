import Papa from 'papaparse'

export interface Sticker {
  id: string
  seccion: string
  descripcion: string
}

export interface StickerWithStatus extends Sticker {
  tengo: boolean
  repetidas: number
}

export type StatusFilter = 'all' | 'tengo' | 'faltan' | 'repetidas'

export interface AlbumStats {
  total: number
  tengo: number
  faltan: number
  repetidas: number
}

/** Valida y concatena catálogos crudos; descarta filas mal formadas y ids repetidos. */
export function parseCatalog(...sources: unknown[]): Sticker[] {
  const seen = new Set<string>()
  const result: Sticker[] = []
  for (const source of sources) {
    if (!Array.isArray(source)) continue
    for (const row of source) {
      if (!row || typeof row !== 'object') continue
      const { id, seccion, descripcion } = row as Record<string, unknown>
      if (typeof id !== 'string' || typeof seccion !== 'string' || typeof descripcion !== 'string') continue
      const key = id.trim().toUpperCase()
      if (!key || seen.has(key)) continue
      seen.add(key)
      result.push({ id: key, seccion, descripcion })
    }
  }
  return result
}

export function computeStats(stickers: StickerWithStatus[]): AlbumStats {
  const total = stickers.length
  const tengo = stickers.filter(s => s.tengo).length
  const repetidas = stickers.reduce((acc, s) => acc + s.repetidas, 0)
  return { total, tengo, faltan: total - tengo, repetidas }
}

export function filterStickers(
  stickers: StickerWithStatus[],
  opts: { section: string; query: string; status: StatusFilter },
): StickerWithStatus[] {
  let result = stickers
  if (opts.section !== 'Todas') result = result.filter(s => s.seccion === opts.section)

  const q = opts.query.trim().toLowerCase()
  if (q) result = result.filter(s => s.descripcion.toLowerCase().includes(q) || s.id.toLowerCase().includes(q))

  if (opts.status === 'tengo') result = result.filter(s => s.tengo)
  else if (opts.status === 'faltan') result = result.filter(s => !s.tengo)
  else if (opts.status === 'repetidas') result = result.filter(s => s.repetidas > 0)
  return result
}

/** Une catálogo y colección guardada; lo que no está en la colección cuenta como no tenida. */
export function mergeCollection(
  catalog: Sticker[],
  collection: Record<string, { tengo: boolean; repetidas: number }>,
): StickerWithStatus[] {
  return catalog.map(s => ({
    ...s,
    tengo: collection[s.id]?.tengo ?? false,
    repetidas: collection[s.id]?.repetidas ?? 0,
  }))
}

export function buildCsv(type: 'missing' | 'duplicates', stickers: StickerWithStatus[]): string {
  const rows = type === 'missing' ? stickers.filter(s => !s.tengo) : stickers.filter(s => s.repetidas > 0)
  return Papa.unparse(rows.map(s => ({
    ID: s.id,
    Sección: s.seccion,
    Descripción: s.descripcion,
    ...(type === 'duplicates' ? { Repetidas: s.repetidas } : {}),
  })))
}
