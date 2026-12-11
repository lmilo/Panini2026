<script setup lang="ts">
defineEmits<{
  export: [type: 'missing' | 'duplicates']
}>()
</script>

<template>
  <div class="flex gap-2">
    <button
      class="flex items-center gap-1 rounded-lg border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-400 transition-colors hover:bg-red-100 dark:hover:bg-red-900/40"
      @click="$emit('export', 'missing')"
    >
      <AppIcon name="export" :size="14" /> Exportar faltantes
    </button>
    <button
      class="flex items-center gap-1 rounded-lg border border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-900/20 px-3 py-1.5 text-xs font-semibold text-orange-700 dark:text-orange-400 transition-colors hover:bg-orange-100 dark:hover:bg-orange-900/40"
      @click="$emit('export', 'duplicates')"
    >
      <AppIcon name="export" :size="14" /> Exportar repetidas
    </button>
  </div>
</template>
