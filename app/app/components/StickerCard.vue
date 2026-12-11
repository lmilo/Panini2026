<script setup lang="ts">
import type { StickerWithStatus } from '~/utils/albumLogic'

const props = defineProps<{
  sticker: StickerWithStatus
}>()

const emit = defineEmits<{
  toggleTengo: [id: string]
  updateRepetidas: [id: string, cantidad: number]
}>()

const cardClass = computed(() => {
  if (props.sticker.repetidas > 0) return 'bg-orange-50 dark:bg-orange-900/30 border-orange-400 dark:border-orange-600'
  if (props.sticker.tengo) return 'bg-green-50 dark:bg-green-900/30 border-green-400 dark:border-green-600'
  return 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
})

const badgeClass = computed(() => {
  if (props.sticker.repetidas > 0) return 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300'
  if (props.sticker.tengo) return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
  return 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
})

const confirming = ref(false)

function handleClick() {
  if (props.sticker.tengo) {
    confirming.value = true
  } else {
    emit('toggleTengo', props.sticker.id)
  }
}

function confirmUnmark() {
  confirming.value = false
  emit('toggleTengo', props.sticker.id)
}
</script>

<template>
  <div
    class="relative flex flex-col items-center gap-1 rounded-lg border-2 p-2 transition-all duration-150 cursor-pointer select-none"
    :class="cardClass"
    @click="handleClick"
  >
    <span class="text-xs font-bold" :class="badgeClass">
      {{ sticker.id }}
    </span>
    <span class="text-center text-[10px] leading-tight text-gray-600 dark:text-gray-400 line-clamp-2">
      {{ sticker.descripcion }}
    </span>

    <!-- Repetidas input -->
    <div
      v-if="sticker.tengo && !confirming"
      class="mt-1 flex items-center gap-1"
      @click.stop
    >
      <button
        class="w-5 h-5 rounded text-xs font-bold bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 flex items-center justify-center text-gray-700 dark:text-gray-200"
        @click="emit('updateRepetidas', sticker.id, sticker.repetidas - 1)"
      >-</button>
      <span class="text-xs font-semibold w-4 text-center dark:text-gray-200">{{ sticker.repetidas }}</span>
      <button
        class="w-5 h-5 rounded text-xs font-bold bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 flex items-center justify-center text-gray-700 dark:text-gray-200"
        @click="emit('updateRepetidas', sticker.id, sticker.repetidas + 1)"
      >+</button>
    </div>

    <!-- Unmark confirmation -->
    <div
      v-if="confirming"
      class="mt-1 flex items-center gap-1"
      @click.stop
    >
      <button
        class="rounded px-1.5 py-0.5 text-[10px] font-bold bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200"
        @click="confirmUnmark"
      ><AppIcon name="check" :size="11" /> Sí</button>
      <button
        class="rounded px-1.5 py-0.5 text-[10px] font-bold bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
        aria-label="Cancelar"
        @click="confirming = false"
      ><AppIcon name="x" :size="11" /></button>
    </div>
  </div>
</template>
