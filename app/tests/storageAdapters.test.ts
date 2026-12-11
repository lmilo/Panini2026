import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createLocalAdapter, LOCAL_STORAGE_KEY, type KeyValueStore } from '../app/storage/localAdapter'
import { createRemoteAdapter } from '../app/storage/remoteAdapter'

const catalog = [
  { id: 'MEX1', seccion: 'Mexico', descripcion: 'Escudo' },
  { id: 'MEX2', seccion: 'Mexico', descripcion: 'Portero' },
  { id: 'ARG1', seccion: 'Argentina', descripcion: 'Escudo' },
]

function memoryStore(initial?: string): KeyValueStore & { dump(): string | null } {
  let value: string | null = initial ?? null
  return { getItem: () => value, setItem: (_k, v) => { value = v }, dump: () => value }
}

describe('adaptador local', () => {
  let store: ReturnType<typeof memoryStore>
  beforeEach(() => { store = memoryStore() })
  const make = () => createLocalAdapter(async () => catalog, store)

  it('arranca con todo en falta', async () => {
    const all = await make().load()
    expect(all).toHaveLength(3)
    expect(all.every(s => !s.tengo && s.repetidas === 0)).toBe(true)
  })

  it('persiste marcas y repetidas entre instancias (como recargar la página)', async () => {
    await make().setSticker('MEX1', true, 2)
    const reloaded = await make().load()
    expect(reloaded.find(s => s.id === 'MEX1')).toMatchObject({ tengo: true, repetidas: 2 })
    expect(reloaded.find(s => s.id === 'MEX2')).toMatchObject({ tengo: false, repetidas: 0 })
  })

  it('desmarcar una lámina borra sus repetidas', async () => {
    const adapter = make()
    await adapter.setSticker('MEX1', true, 3)
    await adapter.setSticker('MEX1', false, 3)
    expect((await adapter.load()).find(s => s.id === 'MEX1')).toMatchObject({ tengo: false, repetidas: 0 })
  })

  it('solo guarda láminas con datos', async () => {
    const adapter = make()
    await adapter.setSticker('MEX1', true, 0)
    await adapter.setSticker('MEX2', true, 0)
    await adapter.setSticker('MEX2', false, 0)
    expect(Object.keys(JSON.parse(store.dump()!).items)).toEqual(['MEX1'])
  })

  it('bulkMark normaliza ids, separa los desconocidos y respeta las repetidas', async () => {
    const adapter = make()
    await adapter.setSticker('MEX1', true, 2)
    const result = await adapter.bulkMark([' mex1', 'arg1', 'ZZZ9'])
    expect(result).toEqual({ marked: ['MEX1', 'ARG1'], notFound: ['ZZZ9'] })
    const all = await adapter.load()
    expect(all.find(s => s.id === 'MEX1')).toMatchObject({ tengo: true, repetidas: 2 })
    expect(all.find(s => s.id === 'ARG1')!.tengo).toBe(true)
  })

  it('un JSON corrupto no rompe la carga', async () => {
    store = memoryStore('{no es json')
    expect((await make().load()).every(s => !s.tengo)).toBe(true)
  })

  it('usa una clave versionada', async () => {
    await make().setSticker('MEX1', true, 0)
    expect(JSON.parse(store.dump()!).v).toBe(1)
    expect(LOCAL_STORAGE_KEY).toContain(':v1')
  })

  it('exporta faltantes en CSV', async () => {
    const adapter = make()
    await adapter.setSticker('MEX1', true, 0)
    const lines = (await adapter.exportCsv('missing')).split('\r\n')
    expect(lines.slice(1).map(l => l.split(',')[0])).toEqual(['MEX2', 'ARG1'])
  })
})

describe('adaptador remoto', () => {
  it('traduce cada operación a su endpoint', async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, marked: ['MEX1'], notFound: [] })
    const adapter = createRemoteAdapter(fetcher as never)

    await adapter.load()
    await adapter.setSticker('MEX1', true, 2)
    await adapter.bulkMark(['MEX1'])
    await adapter.exportCsv('duplicates')

    expect(fetcher.mock.calls).toEqual([
      ['/api/stickers'],
      ['/api/sticker', { method: 'PUT', body: { id: 'MEX1', tengo: true, repetidas: 2 } }],
      ['/api/bulk', { method: 'PUT', body: { ids: ['MEX1'] } }],
      ['/api/export?type=duplicates'],
    ])
  })
})
