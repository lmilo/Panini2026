<script setup lang="ts">
const { upcoming, finished, loading, fetchMatches, formatMatchDate, formatMatchTime } = useMatches()
await fetchMatches()

const allMatches = computed(() => [...upcoming.value, ...finished.value])
</script>

<template>
  <div v-if="loading" class="flex justify-center py-4">
    <div class="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
  </div>

  <div v-else-if="allMatches.length > 0" class="space-y-2">
    <div class="flex items-center justify-between">
      <h2 class="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">Partidos FIFA World Cup 2026</h2>
      <span class="text-xs text-gray-400 dark:text-gray-500">{{ upcoming.length }} próximos · {{ finished.length }} finalizados</span>
    </div>

    <div class="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
      <div
        v-for="match in allMatches"
        :key="match.idEvent"
        class="flex-shrink-0 w-60 rounded-xl border bg-white dark:bg-gray-800 shadow-sm p-3 space-y-2"
        :class="match.strStatus === 'Match Finished' ? 'border-gray-200 dark:border-gray-700 opacity-75' : 'border-blue-100 dark:border-blue-800'"
      >
        <!-- Status + date -->
        <div class="flex items-center justify-between">
          <span
            class="text-xs font-bold px-2 py-0.5 rounded-full"
            :class="match.strStatus === 'Match Finished'
              ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
              : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'"
          >
            {{ match.strStatus === 'Match Finished' ? 'Finalizado' : 'Próximo' }}
          </span>
          <span class="text-xs text-gray-400 dark:text-gray-500">Grupo {{ match.strGroup }}</span>
        </div>

        <!-- Teams row -->
        <div class="flex items-center justify-between gap-2">
          <!-- Home -->
          <div class="flex flex-col items-center gap-1 flex-1 min-w-0">
            <img
              v-if="match.strHomeTeamBadge"
              :src="match.strHomeTeamBadge"
              :alt="match.strHomeTeam"
              class="h-8 w-8 object-contain"
            />
            <span class="text-xs font-semibold text-gray-700 dark:text-gray-300 text-center truncate w-full text-center">{{ match.strHomeTeam }}</span>
          </div>

          <!-- Score / VS -->
          <div class="text-center flex-shrink-0">
            <template v-if="match.strStatus === 'Match Finished'">
              <span class="text-lg font-bold text-gray-800 dark:text-gray-100">
                {{ match.intHomeScore }} - {{ match.intAwayScore }}
              </span>
            </template>
            <template v-else>
              <div class="text-xs font-bold text-gray-400 dark:text-gray-500">VS</div>
              <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ formatMatchTime(match.strTimestamp) }}</div>
            </template>
          </div>

          <!-- Away -->
          <div class="flex flex-col items-center gap-1 flex-1 min-w-0">
            <img
              v-if="match.strAwayTeamBadge"
              :src="match.strAwayTeamBadge"
              :alt="match.strAwayTeam"
              class="h-8 w-8 object-contain"
            />
            <span class="text-xs font-semibold text-gray-700 dark:text-gray-300 text-center truncate w-full text-center">{{ match.strAwayTeam }}</span>
          </div>
        </div>

        <!-- Date + venue -->
        <div class="text-center text-xs text-gray-400 dark:text-gray-500 border-t border-gray-100 dark:border-gray-700 pt-1.5">
          {{ formatMatchDate(match.strTimestamp) }} · {{ match.strCity || match.strVenue }}
        </div>
      </div>
    </div>
  </div>
</template>
