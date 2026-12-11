<script setup lang="ts">
const store = useAchievementsStore()
const unlocked = computed(() => store.achievements.filter(a => a.unlocked).sort((a, b) =>
  new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime()
))
const locked = computed(() => store.achievements.filter(a => !a.unlocked))

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>

<template>
  <div class="space-y-5">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h2 class="text-base font-bold text-gray-800 dark:text-gray-100">Logros</h2>
      <span class="text-sm font-semibold text-indigo-600 dark:text-indigo-400">{{ store.unlockedCount }} / {{ store.totalCount }}</span>
    </div>

    <!-- Progress -->
      <div class="rounded-full bg-gray-200 dark:bg-gray-700 h-2 overflow-hidden">
      <div
        class="h-full bg-indigo-500 transition-all duration-500"
        :style="{ width: `${(store.unlockedCount / store.totalCount) * 100}%` }"
      />
    </div>

    <!-- Unlocked -->
    <div v-if="unlocked.length > 0">
      <p class="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-2">Desbloqueados</p>
      <ul class="space-y-2">
        <li
          v-for="a in unlocked"
          :key="a.id"
          class="flex items-center gap-3 rounded-xl border border-indigo-100 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/30 px-4 py-3"
        >
          <span class="text-indigo-500 dark:text-indigo-400"><AppIcon :name="a.icon" :size="26" /></span>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-indigo-800 dark:text-indigo-300">{{ a.title }}</p>
            <p class="text-xs text-indigo-500 dark:text-indigo-400">{{ a.description }}</p>
          </div>
          <span class="text-xs text-indigo-400 whitespace-nowrap">{{ formatDate(a.unlockedAt!) }}</span>
        </li>
      </ul>
    </div>

    <!-- Locked -->
    <div v-if="locked.length > 0">
      <p class="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Pendientes</p>
      <ul class="space-y-2">
        <li
          v-for="a in locked"
          :key="a.id"
          class="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3"
        >
          <div class="flex items-center gap-3">
            <span class="text-gray-400 opacity-50"><AppIcon :name="a.icon" :size="26" /></span>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-gray-500 dark:text-gray-400">{{ a.title }}</p>
              <p class="text-xs text-gray-400 dark:text-gray-500">{{ a.description }}</p>
            </div>
            <span class="text-xs text-gray-400 whitespace-nowrap">{{ a.progress }} / {{ a.total }}</span>
          </div>
          <!-- Progress bar -->
          <div class="mt-2 rounded-full bg-gray-100 dark:bg-gray-700 h-1.5 overflow-hidden">
            <div
              class="h-full bg-gray-300 transition-all duration-300"
              :style="{ width: `${Math.min((a.progress / a.total) * 100, 100)}%` }"
            />
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
