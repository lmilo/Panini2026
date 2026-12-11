import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { buildCsv, computeStats, filterStickers, mergeCollection, parseCatalog, type StickerWithStatus } from '../app/utils/albumLogic'

const readJson = (name: string) => JSON.parse(readFileSync(new URL(`../../${name}`, import.meta.url), 'utf8'))

const sample: StickerWithStatus[] = [
  { id: 'MEX1', seccion: 'Mexico', descripcion: 'Escudo', tengo: true, repetidas: 2 },
  { id: 'MEX2', seccion: 'Mexico', descripcion: 'Portero', tengo: false, repetidas: 0 },
  { id: 'ARG1', seccion: 'Argentina', descripcion: 'Escudo', tengo: true, repetidas: 0 },
  { id: 'ARG2', seccion: 'Argentina', descripcion: 'Lionel Messi', tengo: true, repetidas: 1 },
]

describe('parseCatalog con los catálogos reales', () => {
  const catalog = parseCatalog(readJson('panini_wc2026_stickers.json'), readJson('cocacola_panini_wc2026.json'))

  it('suma las 993 láminas (979 + 14) sin ids repetidos', () => {
    expect(catalog).toHaveLength(993)
    expect(new Set(catalog.map(s => s.id)).size).toBe(993)
  })

  it('conserva las 51 secciones', () => {
    expect(new Set(catalog.map(s => s.seccion)).size).toBe(51)
  })
})

describe('parseCatalog con datos sucios', () => {
  it('descarta filas inválidas, normaliza el id y deduplica', () => {
    const result = parseCatalog(
      [{ id: ' mex1 ', seccion: 'Mexico', descripcion: 'A' }, { id: 'MEX1', seccion: 'X', descripcion: 'B' }, { id: 5 }, null, 'x'],
      'no-es-array',
      [{ id: 'ARG1', seccion: 'Argentina', descripcion: 'C' }],
    )
    expect(result.map(s => s.id)).toEqual(['MEX1', 'ARG1'])
    expect(result[0]!.descripcion).toBe('A')
  })
})

describe('computeStats', () => {
  it('cuenta tengo, faltan y suma las repetidas', () => {
    expect(computeStats(sample)).toEqual({ total: 4, tengo: 3, faltan: 1, repetidas: 3 })
  })

  it('álbum vacío da ceros', () => {
    expect(computeStats([])).toEqual({ total: 0, tengo: 0, faltan: 0, repetidas: 0 })
  })
})

describe('filterStickers', () => {
  const base = { section: 'Todas', query: '', status: 'all' as const }

  it('filtra por sección', () => {
    expect(filterStickers(sample, { ...base, section: 'Mexico' }).map(s => s.id)).toEqual(['MEX1', 'MEX2'])
  })

  it('busca por descripción o id sin distinguir mayúsculas', () => {
    expect(filterStickers(sample, { ...base, query: ' messi ' }).map(s => s.id)).toEqual(['ARG2'])
    expect(filterStickers(sample, { ...base, query: 'mex2' }).map(s => s.id)).toEqual(['MEX2'])
  })

  it('faltantes y repetidas', () => {
    expect(filterStickers(sample, { ...base, status: 'faltan' }).map(s => s.id)).toEqual(['MEX2'])
    expect(filterStickers(sample, { ...base, status: 'repetidas' }).map(s => s.id)).toEqual(['MEX1', 'ARG2'])
  })

  it('combina filtros', () => {
    expect(filterStickers(sample, { section: 'Argentina', query: 'escudo', status: 'tengo' }).map(s => s.id)).toEqual(['ARG1'])
  })
})

describe('mergeCollection', () => {
  it('lo que no está en la colección queda como no tenido', () => {
    const merged = mergeCollection(
      [{ id: 'A', seccion: 'S', descripcion: 'd' }, { id: 'B', seccion: 'S', descripcion: 'd' }],
      { A: { tengo: true, repetidas: 3 } },
    )
    expect(merged.map(s => [s.id, s.tengo, s.repetidas])).toEqual([['A', true, 3], ['B', false, 0]])
  })
})

describe('buildCsv', () => {
  it('faltantes no lleva columna Repetidas', () => {
    const csv = buildCsv('missing', sample)
    expect(csv.split('\r\n')).toEqual(['ID,Sección,Descripción', 'MEX2,Mexico,Portero'])
  })

  it('repetidas incluye la cantidad', () => {
    const lines = buildCsv('duplicates', sample).split('\r\n')
    expect(lines[0]).toBe('ID,Sección,Descripción,Repetidas')
    expect(lines.slice(1)).toEqual(['MEX1,Mexico,Escudo,2', 'ARG2,Argentina,Lionel Messi,1'])
  })
})
