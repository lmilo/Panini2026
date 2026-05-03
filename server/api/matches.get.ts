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

export default defineEventHandler(async (): Promise<WorldCupMatch[]> => {
  const data = await $fetch<{ events: WorldCupMatch[] | null }>(
    'https://www.thesportsdb.com/api/v1/json/3/eventsseason.php?id=4429&s=2026'
  )
  return data.events ?? []
})
