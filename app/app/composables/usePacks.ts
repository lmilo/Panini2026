const STORAGE_KEY = 'panini2026:packs'

export const usePacks = () => {
  const packsOpened = useState<number>('packs:opened', () => 0)
  const pricePerPack = useState<number>('packs:price', () => 3000)

  function load() {
    if (!import.meta.client) return
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const data = JSON.parse(saved)
        packsOpened.value = data.packsOpened ?? 0
        pricePerPack.value = data.pricePerPack ?? 3000
      }
    } catch {}
  }

  function save() {
    if (!import.meta.client) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      packsOpened: packsOpened.value,
      pricePerPack: pricePerPack.value,
    }))
  }

  function addPacks(qty: number) {
    packsOpened.value = Math.max(0, packsOpened.value + qty)
    save()
  }

  function updatePrice(price: number) {
    pricePerPack.value = Math.max(0, price)
    save()
  }

  const totalStickers = computed(() => packsOpened.value * 5)
  const totalSpent = computed(() => packsOpened.value * pricePerPack.value)

  return { packsOpened, pricePerPack, totalStickers, totalSpent, load, addPacks, updatePrice }
}
