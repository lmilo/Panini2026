import type { StickerWithStatus } from '~/composables/useAlbum'

export const useAchievementEvents = () => {
  const store = useAchievementsStore()

  // Share the same stickers state from useAlbum via useState key
  const stickers = useState<StickerWithStatus[]>('album:stickers', () => [])

  // Watch for any change in sticker tengo/repetidas state
  watch(
    () => stickers.value.map(s => `${s.id}:${s.tengo}:${s.repetidas}`).join(','),
    () => {
      if (stickers.value.length > 0) {
        store.evaluate(stickers.value)
      }
    }
  )

  onMounted(() => {
    store.load()
    // Evaluate on mount in case stickers are already loaded
    if (stickers.value.length > 0) {
      store.evaluate(stickers.value)
    }
  })
}
