<script setup lang="ts">
defineProps<{
  sections: string[]
  activeSection: string
  sectionBadges?: Record<string, string>
}>()

defineEmits<{
  select: [section: string]
}>()
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="section in sections"
      :key="section"
      class="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors"
      :class="
        activeSection === section
          ? 'bg-blue-600 text-white'
          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
      "
      @click="$emit('select', section)"
    >
      <img
        v-if="sectionBadges?.[section]"
        :src="sectionBadges[section]"
        :alt="section"
        class="h-4 w-4 object-contain"
        :class="activeSection === section ? 'brightness-0 invert' : ''"
      />
      {{ section }}
    </button>
  </div>
</template>
