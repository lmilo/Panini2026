<script setup lang="ts">
const { packsOpened, pricePerPack, totalStickers, totalSpent, load, addPacks, updatePrice } = usePacks()
const { stats } = useAlbum()

onMounted(load)

const costPerNew = computed(() => {
  const newStickers = stats.value.tengo
  if (newStickers === 0) return 0
  return Math.round(totalSpent.value / newStickers)
})

const duplicatesObtained = computed(() =>
  Math.max(0, totalStickers.value - stats.value.tengo)
)

function formatCOP(n: number) {
  return n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
}
</script>

<template>
  <div class="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 space-y-4">
    <h3 class="text-sm font-bold text-gray-700 dark:text-gray-200"><AppIcon name="package" :size="16" /> Contador de sobres</h3>

    <div class="grid grid-cols-2 gap-3">
      <!-- Packs opened -->
      <div>
        <label class="text-xs text-gray-500 dark:text-gray-400 block mb-1">Sobres abiertos</label>
        <div class="flex items-center gap-1">
          <button
            class="rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-2 py-1 text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
            @click="addPacks(-1)"
          >−</button>
          <input
            type="number"
            min="0"
            :value="packsOpened"
            class="w-16 text-center rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 py-1 text-sm font-bold text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-300"
            @change="addPacks(Number(($event.target as HTMLInputElement).value) - packsOpened)"
          />
          <button
            class="rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-2 py-1 text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
            @click="addPacks(1)"
          >+</button>
        </div>
      </div>

      <!-- Price per pack -->
      <div>
        <label class="text-xs text-gray-500 dark:text-gray-400 block mb-1">Precio por sobre</label>
        <input
          type="number"
          min="0"
          :value="pricePerPack"
          class="w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 px-2 py-1 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-300"
          @change="updatePrice(Number(($event.target as HTMLInputElement).value))"
        />
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 gap-2 text-center">
      <div class="rounded-lg bg-gray-50 dark:bg-gray-700 p-2">
        <div class="text-lg font-bold text-gray-800 dark:text-gray-100">{{ totalStickers }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400">Láminas totales</div>
      </div>
      <div class="rounded-lg bg-gray-50 dark:bg-gray-700 p-2">
        <div class="text-lg font-bold text-orange-600">{{ duplicatesObtained }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400">Repetidas aprox.</div>
      </div>
      <div class="rounded-lg bg-green-50 dark:bg-green-900/30 p-2">
        <div class="text-lg font-bold text-green-700 dark:text-green-400">{{ formatCOP(totalSpent) }}</div>
        <div class="text-xs text-green-600 dark:text-green-500">Total gastado</div>
      </div>
      <div class="rounded-lg bg-blue-50 dark:bg-blue-900/30 p-2">
        <div class="text-lg font-bold text-blue-700 dark:text-blue-400">
          {{ costPerNew > 0 ? formatCOP(costPerNew) : '—' }}
        </div>
        <div class="text-xs text-blue-600 dark:text-blue-500">Por lámina nueva</div>
      </div>
    </div>
  </div>
</template>
