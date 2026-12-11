<script setup lang="ts">
const store = useAchievementsStore()

let timer: ReturnType<typeof setTimeout> | null = null

watch(() => store.pendingToast, (toast) => {
  if (!toast) return
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    store.clearToast()
    timer = null
  }, 4000)
})
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="translate-y-4 opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-4 opacity-0"
  >
    <div
      v-if="store.pendingToast"
      class="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-gray-800 px-5 py-4 shadow-xl max-w-xs"
    >
      <span class="text-indigo-500 dark:text-indigo-400"><AppIcon :name="store.pendingToast.icon" :size="32" /></span>
      <div class="flex-1 min-w-0">
        <p class="text-xs font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wide">¡Logro desbloqueado!</p>
        <p class="text-sm font-bold text-gray-800 dark:text-gray-100">{{ store.pendingToast.title }}</p>
        <p class="text-xs text-gray-500 dark:text-gray-400">{{ store.pendingToast.description }}</p>
      </div>
      <button class="text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-300 ml-1" aria-label="Cerrar" @click="store.clearToast"><AppIcon name="x" :size="16" /></button>
    </div>
  </Transition>
</template>
