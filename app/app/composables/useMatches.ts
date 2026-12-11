import type { WorldCupMatch } from '~~/server/api/matches.get'
import { SECTION_TO_TEAM, TEAM_TO_SECTION } from '~/utils/sectionTeamMap'

export { type WorldCupMatch }

export const useMatches = () => {
  const matches = useState<WorldCupMatch[]>('matches:all', () => [])
  const loading = useState<boolean>('matches:loading', () => false)

  const upcoming = computed(() =>
    matches.value
      .filter(m => m.strStatus === 'Not Started')
      .sort((a, b) => new Date(a.strTimestamp).getTime() - new Date(b.strTimestamp).getTime())
  )

  const finished = computed(() =>
    matches.value
      .filter(m => m.strStatus === 'Match Finished')
      .sort((a, b) => new Date(b.strTimestamp).getTime() - new Date(a.strTimestamp).getTime())
  )

  // Map: lowercase team name → badge URL (built from match data)
  const teamBadgeMap = computed<Record<string, string>>(() => {
    const map: Record<string, string> = {}
    for (const m of matches.value) {
      if (m.strHomeTeam && m.strHomeTeamBadge) map[m.strHomeTeam.toLowerCase()] = m.strHomeTeamBadge
      if (m.strAwayTeam && m.strAwayTeamBadge) map[m.strAwayTeam.toLowerCase()] = m.strAwayTeamBadge
    }
    return map
  })

  // Map: section code → badge URL (built from actual match data via reverse lookup)
  const sectionBadgeMap = computed<Record<string, string>>(() => {
    const result: Record<string, string> = {}
    for (const m of matches.value) {
      if (m.strHomeTeam && m.strHomeTeamBadge) {
        const section = TEAM_TO_SECTION[m.strHomeTeam.toLowerCase()]
        if (section) result[section] = m.strHomeTeamBadge
      }
      if (m.strAwayTeam && m.strAwayTeamBadge) {
        const section = TEAM_TO_SECTION[m.strAwayTeam.toLowerCase()]
        if (section) result[section] = m.strAwayTeamBadge
      }
    }
    return result
  })

  async function fetchMatches() {
    if (matches.value.length > 0) return
    loading.value = true
    try {
      matches.value = await $fetch<WorldCupMatch[]>('/api/matches')
    } catch {
      matches.value = []
    } finally {
      loading.value = false
    }
  }

  // El timestamp viene en UTC pero sin sufijo 'Z'; lo añadimos para que se parsee como UTC
  // y luego formateamos siempre en hora de Colombia (UTC-5), sin depender de la zona del cliente.
  function toUtcDate(timestamp: string): Date {
    return new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(timestamp) ? timestamp : `${timestamp}Z`)
  }

  function formatMatchDate(timestamp: string): string {
    return toUtcDate(timestamp).toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      timeZone: 'America/Bogota',
    })
  }

  function formatMatchTime(timestamp: string): string {
    return toUtcDate(timestamp).toLocaleTimeString('es-CO', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'America/Bogota',
    })
  }

  return { matches, loading, upcoming, finished, teamBadgeMap, sectionBadgeMap, fetchMatches, formatMatchDate, formatMatchTime }
}
