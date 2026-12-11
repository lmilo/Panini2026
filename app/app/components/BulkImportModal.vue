<script setup lang="ts">
const emit = defineEmits<{ close: [] }>()
const { stickers, bulkMark } = useAlbum()

const textarea = ref('')
const result = ref<{ marked: string[]; notFound: string[] } | null>(null)
const loading = ref(false)
const error = ref('')

const parsed = computed(() => {
  return textarea.value
    .split(/[\s,;\n]+/)
    .map(s => s.trim().toUpperCase())
    .filter(Boolean)
})

const preview = computed(() => {
  const knownIds = new Set(stickers.value.map(s => s.id))
  const found = parsed.value.filter(id => knownIds.has(id))
  const notFound = parsed.value.filter(id => !knownIds.has(id))
  return { found, notFound }
})

async function apply() {
  if (!preview.value.found.length) return
  loading.value = true
  error.value = ''
  try {
    result.value = await bulkMark(preview.value.found)
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Error inesperado'
  } finally {
    loading.value = false
  }
}

function reset() {
  textarea.value = ''
  result.value = null
  error.value = ''
}
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" @click.self="emit('close')">
      <div class="w-full max-w-lg rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="font-bold text-gray-800 dark:text-gray-100"><AppIcon name="import" :size="18" /> Importación masiva</h3>
          <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl leading-none" @click="emit('close')">×</button>
        </div>

        <template v-if="!result">
          <p class="text-xs text-gray-500 dark:text-gray-400">
            Pega los IDs de las láminas separados por espacio, coma o nueva línea.
          </p>
          <textarea
            v-model="textarea"
            rows="5"
            placeholder="Ej: ARG1 ARG2 MEX3, BRA5&#10;ESP1"
            class="w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
          />

          <div v-if="parsed.length > 0" class="rounded-lg bg-gray-50 dark:bg-gray-700 p-3 space-y-1 text-xs">
            <p>
              <span class="font-semibold text-green-700 dark:text-green-400">{{ preview.found.length }}</span>
              láminas encontradas
              <span v-if="preview.notFound.length" class="ml-1 text-red-600 dark:text-red-400">
                · {{ preview.notFound.length }} no encontradas:
                <span class="font-mono">{{ preview.notFound.slice(0, 8).join(', ') }}{{ preview.notFound.length > 8 ? '…' : '' }}</span>
              </span>
            </p>
          </div>

          <p v-if="error" class="text-xs text-red-600 dark:text-red-400">{{ error }}</p>

          <div class="flex gap-2 justify-end">
            <button
              class="px-4 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              @click="emit('close')"
            >Cancelar</button>
            <button
              :disabled="preview.found.length === 0 || loading"
              class="px-4 py-1.5 text-sm rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-40 hover:bg-blue-700"
              @click="apply"
            >
              {{ loading ? 'Importando…' : `Marcar ${preview.found.length} láminas` }}
            </button>
          </div>
        </template>

        <template v-else>
          <div class="text-center space-y-2 py-4">
            <p class="text-green-600"><AppIcon name="check-circle" :size="40" /></p>
            <p class="font-bold text-gray-800 dark:text-gray-100">
              {{ result.marked.length }} láminas marcadas
            </p>
            <p v-if="result.notFound.length" class="text-xs text-red-600 dark:text-red-400">
              No encontradas: {{ result.notFound.join(', ') }}
            </p>
          </div>
          <div class="flex gap-2 justify-center">
            <button
              class="px-4 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              @click="reset"
            >Importar más</button>
            <button
              class="px-4 py-1.5 text-sm rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
              @click="emit('close')"
            >Cerrar</button>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>
