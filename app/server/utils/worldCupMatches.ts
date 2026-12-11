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

// El SSR de `/` espera esta llamada: sin límite, un proveedor lento tumba la portada (504).
export const SPORTSDB_TIMEOUT_MS = 3000

export async function fetchWorldCupMatches(
  apiKey: string,
  fetcher: typeof fetch = fetch,
  timeoutMs = SPORTSDB_TIMEOUT_MS,
): Promise<WorldCupMatch[]> {
  try {
    const res = await fetcher(
      `https://www.thesportsdb.com/api/v1/json/${apiKey}/eventsseason.php?id=4429&s=2026`,
      { signal: AbortSignal.timeout(timeoutMs) },
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as { events: WorldCupMatch[] | null }
    return (data.events ?? []).map(m => ({
      ...m,
      strStatus: STATUS_MAP[m.strStatus] ?? m.strStatus,
    }))
  } catch (err) {
    // Los partidos son accesorios: si el proveedor falla o se demora, el álbum sigue sin la franja.
    console.error('[matches] thesportsdb no respondió:', (err as Error).message)
    return []
  }
}
