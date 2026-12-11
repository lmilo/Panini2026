<script setup lang="ts">
const { stats } = useAlbum()
const { pricePerPack } = usePacks()

const TOTAL = 993
const STICKERS_PER_PACK = 5

// Coupon collector's problem: expected additional packs to complete
// E[packs] = (1/5) * sum_{i=k}^{N-1} N/(N-i)
const expectedPacks = computed(() => {
  const k = stats.value.tengo
  const N = TOTAL
  if (k >= N) return 0
  let sum = 0
  for (let i = k; i < N; i++) {
    sum += N / (N - i)
  }
  return Math.ceil(sum / STICKERS_PER_PACK)
})

const optimisticPacks = computed(() => Math.ceil(expectedPacks.value * 0.6))
const pessimisticPacks = computed(() => Math.ceil(expectedPacks.value * 1.6))

const expectedCost = computed(() => expectedPacks.value * pricePerPack.value)

function formatCOP(n: number) {
  return n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
}

const pct = computed(() =>
  TOTAL > 0 ? ((stats.value.tengo / TOTAL) * 100).toFixed(1) : '0'
)
</script>

<template>
  <div class="rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-gray-800 p-4 space-y-3">
    <h3 class="text-sm font-bold text-gray-700 dark:text-gray-200"><AppIcon name="dice" :size="16" /> Simulador de probabilidades</h3>

    <div v-if="stats.tengo >= TOTAL" class="text-center py-4">
      <p class="text-amber-500"><AppIcon name="crown" :size="32" /></p>
      <p class="text-sm font-bold text-green-600">¡Álbum completado!</p>
    </div>

    <template v-else>
      <p class="text-xs text-gray-500 dark:text-gray-400">
        Con <span class="font-bold text-gray-700 dark:text-gray-200">{{ stats.tengo }}/{{ TOTAL }}</span>
        láminas ({{ pct }}%), estadísticamente necesitas:
      </p>

      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="rounded-lg bg-green-50 dark:bg-green-900/30 p-2">
          <div class="text-lg font-bold text-green-700 dark:text-green-400">~{{ optimisticPacks }}</div>
          <div class="text-xs text-green-600 dark:text-green-500">Optimista</div>
        </div>
        <div class="rounded-lg bg-purple-50 dark:bg-purple-900/30 p-2">
          <div class="text-xl font-bold text-purple-700 dark:text-purple-400">~{{ expectedPacks }}</div>
          <div class="text-xs text-purple-600 dark:text-purple-500">Esperado</div>
        </div>
        <div class="rounded-lg bg-red-50 dark:bg-red-900/30 p-2">
          <div class="text-lg font-bold text-red-700 dark:text-red-400">~{{ pessimisticPacks }}</div>
          <div class="text-xs text-red-600 dark:text-red-500">Pesimista</div>
        </div>
      </div>

      <p class="text-xs text-center text-gray-400 dark:text-gray-500">
        Costo estimado: <span class="font-semibold text-gray-600 dark:text-gray-300">{{ formatCOP(expectedCost) }}</span>
        · Precio: {{ formatCOP(pricePerPack) }}/sobre
      </p>
    </template>
  </div>
</template>
