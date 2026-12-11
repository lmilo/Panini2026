import { createLocalAdapter } from '~/storage/localAdapter'
import { createRemoteAdapter } from '~/storage/remoteAdapter'
import { parseCatalog } from '~/utils/albumLogic'
import type { AlbumStorage } from '~/storage/types'

let cached: AlbumStorage | null = null

/** Elige el adaptador según NUXT_PUBLIC_STORAGE: `sheets` (Google Sheets) o `local` (navegador). */
export const useAlbumStorage = (): AlbumStorage => {
  if (cached) return cached

  if (useRuntimeConfig().public.storage === 'sheets') {
    cached = createRemoteAdapter(((url: string, opts?: object) => $fetch(url, opts)) as never)
  }
  else {
    cached = createLocalAdapter(async () => {
      // Dinámico para que el catálogo (~100 KB) no pese en el bundle del modo Sheets
      const [panini, cocaCola] = await Promise.all([
        import('../../../panini_wc2026_stickers.json'),
        import('../../../cocacola_panini_wc2026.json'),
      ])
      return parseCatalog(panini.default, cocaCola.default)
    }, {
      // Diferido: en SSR no existe localStorage y el adaptador solo se usa en el cliente
      getItem: key => globalThis.localStorage.getItem(key),
      setItem: (key, value) => globalThis.localStorage.setItem(key, value),
    })
  }
  return cached
}
