<script setup lang="ts">
import type { StickerWithStatus } from '~/composables/useAlbum'

const props = defineProps<{
  stickers: StickerWithStatus[]
}>()

const emit = defineEmits<{
  toggleTengo: [id: string]
  updateRepetidas: [id: string, cantidad: number]
}>()

const grouped = computed(() => {
  const map = new Map<string, StickerWithStatus[]>()
  for (const s of props.stickers) {
    if (!map.has(s.seccion)) map.set(s.seccion, [])
    map.get(s.seccion)!.push(s)
  }
  return map
})
</script>

<template>
  <div class="space-y-6">
    <div v-for="[section, items] in grouped" :key="section">
      <h3 class="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
        {{ section }}
        <span class="ml-1 text-xs font-normal text-gray-400 dark:text-gray-500">({{ items.filter(s => s.tengo).length }}/{{ items.length }})</span>
      </h3>
      <div class="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
        <StickerCard
          v-for="sticker in items"
          :key="sticker.id"
          :sticker="sticker"
          @toggle-tengo="(id) => emit('toggleTengo', id)"
          @update-repetidas="(id, cantidad) => emit('updateRepetidas', id, cantidad)"
        />
      </div>
    </div>
  </div>
</template>
