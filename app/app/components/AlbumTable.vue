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
  <div class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
    <table class="min-w-full text-sm">
      <thead class="bg-gray-100 dark:bg-gray-800 text-xs uppercase text-gray-500 dark:text-gray-400">
        <tr>
          <th class="px-4 py-2 text-left">ID</th>
          <th class="px-4 py-2 text-left">Descripción</th>
          <th class="px-4 py-2 text-center">Tengo</th>
          <th class="px-4 py-2 text-center">Repetidas</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="[section, items] in grouped" :key="section">
          <tr class="bg-gray-50 dark:bg-gray-800/60">
            <td colspan="4" class="px-4 py-1 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {{ section }}
              <span class="ml-1 font-normal text-gray-400 dark:text-gray-500">({{ items.filter(s => s.tengo).length }}/{{ items.length }})</span>
            </td>
          </tr>
          <tr
            v-for="sticker in items"
            :key="sticker.id"
            class="border-t border-gray-100 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
            :class="{
              'bg-green-50 dark:bg-green-900/20': sticker.tengo && sticker.repetidas === 0,
              'bg-orange-50 dark:bg-orange-900/20': sticker.repetidas > 0,
            }"
          >
            <td class="px-4 py-2 font-mono font-semibold text-gray-700 dark:text-gray-300">{{ sticker.id }}</td>
            <td class="px-4 py-2 text-gray-600 dark:text-gray-400">{{ sticker.descripcion }}</td>
            <td class="px-4 py-2 text-center">
              <input
                type="checkbox"
                :checked="sticker.tengo"
                class="h-4 w-4 cursor-pointer accent-green-500"
                @change="emit('toggleTengo', sticker.id)"
              />
            </td>
            <td class="px-4 py-2 text-center">
              <div v-if="sticker.tengo" class="flex items-center justify-center gap-1">
                <button
                  class="w-6 h-6 rounded bg-gray-200 dark:bg-gray-600 text-xs font-bold hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200"
                  @click="emit('updateRepetidas', sticker.id, sticker.repetidas - 1)"
                >-</button>
                <span class="w-5 text-center font-semibold dark:text-gray-200">{{ sticker.repetidas }}</span>
                <button
                  class="w-6 h-6 rounded bg-gray-200 dark:bg-gray-600 text-xs font-bold hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200"
                  @click="emit('updateRepetidas', sticker.id, sticker.repetidas + 1)"
                >+</button>
              </div>
              <span v-else class="text-gray-300 dark:text-gray-600">—</span>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>
