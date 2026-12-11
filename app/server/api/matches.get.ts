export interface WorldCupMatch {
  idEvent: string
  strEvent: string
  strHomeTeam: string
  strAwayTeam: string
  strHomeTeamBadge: string
  strAwayTeamBadge: string
  strTimestamp: string
  dateEvent: string
  strTime: string
  intHomeScore: string | null
  intAwayScore: string | null
  strStatus: string
  strGroup: string
  strVenue: string
  strCity: string
}

// thesportsdb devuelve status abreviados; los normalizamos al formato que usa el front
const STATUS_MAP: Record<string, string> = {
  NS: 'Not Started',
  FT: 'Match Finished',
  AET: 'Match Finished',
  PEN: 'Match Finished',
}

export default defineEventHandler(async (): Promise<WorldCupMatch[]> => {
  const { sportsdbApiKey } = useRuntimeConfig()
  try {
    const data = await $fetch<{ events: WorldCupMatch[] | null }>(
      `https://www.thesportsdb.com/api/v1/json/${sportsdbApiKey}/eventsseason.php?id=4429&s=2026`
    )
    return (data.events ?? []).map(m => ({
      ...m,
      strStatus: STATUS_MAP[m.strStatus] ?? m.strStatus,
    }))
  } catch (err) {
    // Los partidos son accesorios: si el proveedor falla, el álbum sigue funcionando sin la franja.
    console.error('[matches] thesportsdb no respondió:', (err as Error).message)
    return []
  }
})
