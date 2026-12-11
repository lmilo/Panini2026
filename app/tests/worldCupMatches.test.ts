import { describe, expect, it, vi } from 'vitest'
import { fetchWorldCupMatches } from '../server/utils/worldCupMatches'

const jsonResponse = (body: unknown) => new Response(JSON.stringify(body), { status: 200 })

describe('fetchWorldCupMatches', () => {
  it('devuelve la franja vacía si el proveedor se demora más del límite', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    // Proveedor lento: nunca responde, solo termina cuando la señal aborta.
    const slow = ((_url: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal!.reason))
      })) as unknown as typeof fetch
    const started = Date.now()
    await expect(fetchWorldCupMatches('k', slow, 50)).resolves.toEqual([])
    expect(Date.now() - started).toBeLessThan(1000)
  })

  it('devuelve vacío si el proveedor falla', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const failing = (async () => { throw new Error('boom') }) as unknown as typeof fetch
    await expect(fetchWorldCupMatches('k', failing)).resolves.toEqual([])
  })

  it('normaliza los status cuando responde a tiempo', async () => {
    const ok = (async () => jsonResponse({ events: [{ idEvent: '1', strStatus: 'FT' }] })) as unknown as typeof fetch
    const res = await fetchWorldCupMatches('k', ok)
    expect(res[0]?.strStatus).toBe('Match Finished')
  })
})
