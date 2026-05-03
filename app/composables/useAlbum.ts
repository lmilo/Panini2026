export interface StickerWithStatus {
  id: string
  seccion: string
  descripcion: string
  tengo: boolean
  repetidas: number
}

export type ViewMode = 'grid' | 'table'
export type StatusFilter = 'all' | 'tengo' | 'faltan' | 'repetidas'

export const useAlbum = () => {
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

  const filteredStickers = computed(() => {
    let result = stickers.value

    if (activeSection.value !== 'Todas')
      result = result.filter(s => s.seccion === activeSection.value)

    if (searchQuery.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase()
      result = result.filter(s =>
        s.descripcion.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
      )
    }

    if (statusFilter.value === 'tengo') result = result.filter(s => s.tengo)
    else if (statusFilter.value === 'faltan') result = result.filter(s => !s.tengo)
    else if (statusFilter.value === 'repetidas') result = result.filter(s => s.repetidas > 0)

    return result
  })

  const stats = computed(() => {
    const total = stickers.value.length
    const tengo = stickers.value.filter(s => s.tengo).length
    const faltan = total - tengo
    const repetidas = stickers.value.reduce((acc, s) => acc + s.repetidas, 0)
    return { total, tengo, faltan, repetidas }
  })

  async function fetchStickers() {
    loading.value = true
    try {
      stickers.value = await $fetch<StickerWithStatus[]>('/api/stickers')
    }
    finally {
      loading.value = false
    }
  }

  async function toggleTengo(id: string) {
    const sticker = stickers.value.find(s => s.id === id)
    if (!sticker) return

    // Optimistic update
    sticker.tengo = !sticker.tengo
    if (!sticker.tengo) sticker.repetidas = 0

    await $fetch('/api/sticker', {
      method: 'PUT',
      body: { id, tengo: sticker.tengo, repetidas: sticker.repetidas },
    })
  }

  async function updateRepetidas(id: string, cantidad: number) {
    const sticker = stickers.value.find(s => s.id === id)
    if (!sticker) return

    const value = Math.max(0, cantidad)

    // Optimistic update
    sticker.repetidas = value

    await $fetch('/api/sticker', {
      method: 'PUT',
      body: { id, tengo: sticker.tengo, repetidas: value },
    })
  }

  async function bulkMark(ids: string[]): Promise<{ marked: string[]; notFound: string[] }> {
    const result = await $fetch<{ ok: boolean; marked: string[]; notFound: string[] }>('/api/bulk', {
      method: 'PUT',
      body: { ids },
    })
    // Update local state
    for (const id of result.marked) {
      const sticker = stickers.value.find(s => s.id === id)
      if (sticker) sticker.tengo = true
    }
    return result
  }

  async function exportCSV(type: 'missing' | 'duplicates') {
    const response = await $fetch<string>(`/api/export?type=${type}`)
    const blob = new Blob([response], { type: 'text/csv;charset=utf-8;' })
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
