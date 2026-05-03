<script setup lang="ts">
import { TEAM_TO_SECTION } from '~/utils/sectionTeamMap'

const { matches, teamBadgeMap } = useMatches()
const { activeSection } = useAlbum()

// Build groups from match data
const groups = computed(() => {
  const map: Record<string, { team: string; section: string; badge: string }[]> = {}
  for (const m of matches.value) {
    for (const teamName of [m.strHomeTeam, m.strAwayTeam]) {
      const group = m.strGroup
      if (!group) continue
      if (!map[group]) map[group] = []
      const section = TEAM_TO_SECTION[teamName.toLowerCase()] ?? ''
      const badge = teamBadgeMap.value[teamName.toLowerCase()] ?? ''
      if (!map[group].find(t => t.team === teamName)) {
        map[group].push({ team: teamName, section, badge })
      }
    }
  }
  return Object.entries(map).sort(([a], [b]) => a.localeCompare(b))
})

function selectTeam(section: string) {
  if (!section) return
  activeSection.value = activeSection.value === section ? 'Todas' : section
}
</script>

<template>
  <div v-if="groups.length > 0" class="space-y-2">
    <h2 class="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">Grupos</h2>
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      <div
        v-for="[groupName, teams] in groups"
        :key="groupName"
        class="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 space-y-1"
      >
        <p class="text-xs font-bold text-center text-gray-500 dark:text-gray-400">Grupo {{ groupName }}</p>
        <div class="space-y-1">
          <button
            v-for="t in teams"
            :key="t.team"
            class="flex items-center gap-1.5 w-full rounded-lg px-2 py-1 text-xs transition-colors"
            :class="t.section && activeSection === t.section
              ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-semibold'
              : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'"
            :title="t.section ? `Filtrar láminas de ${t.team}` : t.team"
            @click="selectTeam(t.section)"
          >
            <img v-if="t.badge" :src="t.badge + '/tiny'" :alt="t.team" class="h-4 w-4 object-contain flex-shrink-0" />
            <span v-else class="h-4 w-4 flex-shrink-0" />
            <span class="truncate">{{ t.team }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
