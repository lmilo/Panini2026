import type { WorldCupMatch } from '../utils/worldCupMatches'

export type { WorldCupMatch }

export default defineEventHandler(async (): Promise<WorldCupMatch[]> => {
  const { sportsdbApiKey } = useRuntimeConfig()
  return fetchWorldCupMatches(sportsdbApiKey)
})
