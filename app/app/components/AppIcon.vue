<script setup lang="ts">
// Iconos de trazo (24x24) dibujados como SVG; sustituyen a los emojis para que se vean
// igual en todos los sistemas y hereden el color del texto (currentColor).
const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 18 })

const PATHS: Record<string, string> = {
  ball: '<circle cx="12" cy="12" r="10"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z M12 2v5 M16 10l5-2 M14.5 14.5l3 4 M9.5 14.5l-3 4 M8 10L3 8"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4"/>',
  import: '<path d="M12 3v12 M7 10l5 5 5-5 M5 21h14"/>',
  export: '<path d="M12 15V3 M7 8l5-5 5 5 M5 21h14"/>',
  trophy: '<path d="M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4v2a3 3 0 0 0 3 3 M17 6h3v2a3 3 0 0 1-3 3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  x: '<path d="M6 6l12 12 M18 6L6 18"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  'check-circle': '<circle cx="12" cy="12" r="10"/><path d="M8 12.5l3 3 5-6"/>',
  package: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z M3 8l9 5 9-5 M12 13v8"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/>',
  crown: '<path d="M3 7l4 4 5-7 5 7 4-4-2 12H5z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  trending: '<path d="M3 17l6-6 4 4 8-8 M15 7h6v6"/>',
  zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  medal: '<circle cx="12" cy="15" r="6"/><path d="M8.5 9.5L6 3h4l2 4 2-4h4l-2.5 6.5"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.2 14L7 22l5-3 5 3-1.2-8"/>',
  refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2 M3 12a9 9 0 0 1 15.5-6.2 M21 4v5h-5 M3 20v-5h5"/>',
  book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0-2 2.5z M6 17h13v4H6"/>',
  rocket: '<path d="M5 15c-1 1-2 4-2 6 2 0 5-1 6-2 M14 4c3-2 6-1 7-1 0 1 1 4-1 7l-7 7-6-6z M9 12H4l3-4 M12 15v5l4-3"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0 M17 5a3 3 0 0 1 0 6 M22 20a5 5 0 0 0-4-4.9"/>',
  sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 3v4 M17 5h4"/>',
}
const body = computed(() => PATHS[props.name] ?? '')
</script>

<template>
  <svg
    :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
    class="inline-block shrink-0 align-[-0.15em]" v-html="body"
  />
</template>
