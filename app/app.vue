<script setup lang="ts">
const { load } = useColorMode()
onMounted(load)
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtPage />
  </div>
</template>
