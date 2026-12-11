import { computeStats, filterStickers, type StatusFilter, type StickerWithStatus } from '~/utils/albumLogic'

export type ViewMode = 'grid' | 'table'

export const useAlbum = () => {
  const storage = useAlbumStorage()
  const stickers = useState<StickerWithStatus[]>('album:stickers', () => [])
  const loading = useState<boolean>('album:loading', () => false)
  const activeSection = useState<string>('album:section', () => 'Todas')
  const viewMode = useState<ViewMode>('album:view', () => 'grid')
  const searchQuery = useState<string>('album:search', () => '')
  const statusFilter = useState<StatusFilter>('album:status', () => 'all')

  const sections = computed(() => {
    const unique = [...new Set(stickers.value.map(s => s.seccion))]
    return ['Todas', ...unique]
  })

  const filteredStickers = computed(() =>
    filterStickers(stickers.value, {
      section: activeSection.value,
      query: searchQuery.value,
      status: statusFilter.value,
    }),
  )

  const stats = computed(() => computeStats(stickers.value))

  async function fetchStickers() {
    loading.value = true
    try {
      stickers.value = await storage.load()
    }
    finally {
      loading.value = false
    }
  }

  // Actualización optimista con vuelta atrás si el almacenamiento falla
  async function persist(sticker: StickerWithStatus, next: { tengo: boolean; repetidas: number }) {
    const prev = { tengo: sticker.tengo, repetidas: sticker.repetidas }
    Object.assign(sticker, next)
    try {
      await storage.setSticker(sticker.id, next.tengo, next.repetidas)
    }
    catch (err) {
      Object.assign(sticker, prev)
      throw err
    }
  }

  async function toggleTengo(id: string) {
    const sticker = stickers.value.find(s => s.id === id)
    if (!sticker) return
    const tengo = !sticker.tengo
    await persist(sticker, { tengo, repetidas: tengo ? sticker.repetidas : 0 })
  }

  async function updateRepetidas(id: string, cantidad: number) {
    const sticker = stickers.value.find(s => s.id === id)
    if (!sticker) return
    await persist(sticker, { tengo: sticker.tengo, repetidas: Math.max(0, cantidad) })
  }

  async function bulkMark(ids: string[]): Promise<{ marked: string[]; notFound: string[] }> {
    const result = await storage.bulkMark(ids)
    for (const id of result.marked) {
      const sticker = stickers.value.find(s => s.id === id)
      if (sticker) sticker.tengo = true
    }
    return result
  }

  async function exportCSV(type: 'missing' | 'duplicates') {
    const csv = await storage.exportCsv(type)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = type === 'missing' ? 'faltantes.csv' : 'repetidas.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return {
    stickers,
    loading,
    activeSection,
    viewMode,
    searchQuery,
    statusFilter,
    sections,
    filteredStickers,
    stats,
    fetchStickers,
    toggleTengo,
    updateRepetidas,
    bulkMark,
    exportCSV,
  }
}
