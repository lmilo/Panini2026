import { defineStore } from 'pinia'
import type { StickerWithStatus } from '~/utils/albumLogic'
import type { Achievement, AchievementDefinition, AchievementState } from '~/types/achievement'

const DEFINITIONS: AchievementDefinition[] = [
  { id: 'first_sticker', title: 'Primera lámina', description: 'Pegaste tu primera lámina', icon: 'sparkles', condition: 'stickers_count', threshold: 1 },
  { id: 'stickers_10', title: 'Arrancando', description: 'Tienes 10 láminas', icon: 'package', condition: 'stickers_count', threshold: 10 },
  { id: 'stickers_50', title: 'Coleccionista', description: 'Tienes 50 láminas', icon: 'star', condition: 'stickers_count', threshold: 50 },
  { id: 'stickers_100', title: 'Centenario', description: 'Tienes 100 láminas', icon: 'award', condition: 'stickers_count', threshold: 100 },
  { id: 'stickers_250', title: 'Imparable', description: 'Tienes 250 láminas', icon: 'flame', condition: 'stickers_count', threshold: 250 },
  { id: 'stickers_500', title: 'A full', description: 'Tienes 500 láminas', icon: 'trophy', condition: 'stickers_count', threshold: 500 },
  { id: 'pct_25', title: '25% completado', description: 'Ya tienes el 25% del álbum', icon: 'trending', condition: 'percentage', threshold: 25 },
  { id: 'pct_50', title: 'Mitad del camino', description: 'Ya tienes el 50% del álbum', icon: 'zap', condition: 'percentage', threshold: 50 },
  { id: 'pct_75', title: 'Casi listo', description: 'Ya tienes el 75% del álbum', icon: 'target', condition: 'percentage', threshold: 75 },
  { id: 'pct_100', title: '¡Álbum completo!', description: 'Completaste todas las láminas', icon: 'crown', condition: 'percentage', threshold: 100 },
  { id: 'team_complete', title: 'Equipo completo', description: 'Completaste todas las láminas de un equipo', icon: 'medal', condition: 'team_complete', threshold: 1 },
  { id: 'first_duplicate', title: 'Primera repetida', description: 'Registraste tu primera lámina repetida', icon: 'refresh', condition: 'duplicates_count', threshold: 1 },
  { id: 'duplicates_10', title: 'Lleno de repetidas', description: 'Acumulaste 10 láminas repetidas', icon: 'book', condition: 'duplicates_count', threshold: 10 },
  { id: 'stickers_750', title: 'La recta final', description: 'Tienes 750 láminas', icon: 'rocket', condition: 'stickers_count', threshold: 750 },
  { id: 'streak_3', title: 'Racha imparable', description: 'Marcaste láminas 3 días seguidos', icon: 'flame', condition: 'streak_days', threshold: 3 },
  { id: 'unique_duplicates_25', title: 'Para intercambiar', description: 'Tienes 25 láminas distintas repetidas', icon: 'users', condition: 'unique_duplicates', threshold: 25 },
]

const STORAGE_KEY = 'panini2026:achievements'
const ACTIVITY_KEY = 'panini2026:activity'

function getTodayStr() {
  return new Date().toISOString().slice(0, 10)
}

function recordActivity() {
  if (!import.meta.client) return
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY)
    const dates: string[] = raw ? JSON.parse(raw) : []
    const today = getTodayStr()
    if (!dates.includes(today)) {
      dates.push(today)
      localStorage.setItem(ACTIVITY_KEY, JSON.stringify(dates.sort().slice(-30)))
    }
  } catch {}
}

function getMaxStreak(): number {
  if (!import.meta.client) return 0
  try {
    const dates: string[] = JSON.parse(localStorage.getItem(ACTIVITY_KEY) ?? '[]').sort()
    if (dates.length === 0) return 0
    let max = 1, current = 1
    for (let i = 1; i < dates.length; i++) {
      const diff = (new Date(dates[i]!).getTime() - new Date(dates[i - 1]!).getTime()) / 86400000
      current = diff === 1 ? current + 1 : 1
      max = Math.max(max, current)
    }
    return max
  } catch { return 0 }
}

export const useAchievementsStore = defineStore('achievements', () => {
  const states = ref<Record<string, AchievementState>>({})
  const toastQueue = ref<Achievement[]>([])

  const pendingToast = computed<Achievement | null>(() => toastQueue.value[0] ?? null)

  const achievements = computed<Achievement[]>(() =>
    DEFINITIONS.map(def => ({ ...def, ...(states.value[def.id] ?? { id: def.id, progress: 0, total: def.threshold, unlocked: false }) }))
  )

  const unlockedCount = computed(() => achievements.value.filter(a => a.unlocked).length)
  const totalCount = computed(() => DEFINITIONS.length)

  function load() {
    if (!import.meta.client) return
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) states.value = JSON.parse(saved)
    } catch {}
  }

  function save() {
    if (!import.meta.client) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(states.value))
  }

  function evaluate(stickers: StickerWithStatus[]) {
    if (stickers.length === 0) return

    recordActivity()

    const tengoCount = stickers.filter(s => s.tengo).length
    const total = stickers.length
    const pct = (tengoCount / total) * 100
    const duplicatesCount = stickers.filter(s => s.repetidas > 0).length
    const streak = getMaxStreak()

    const sections = [...new Set(stickers.map(s => s.seccion))]
    const completedTeams = sections.filter(sec => {
      const secStickers = stickers.filter(s => s.seccion === sec)
      return secStickers.length > 0 && secStickers.every(s => s.tengo)
    })

    const newlyUnlocked: Achievement[] = []

    for (const def of DEFINITIONS) {
      const current = states.value[def.id]
      if (current?.unlocked) continue

      let progress = 0
      let achievementTotal = def.threshold
      let unlocked = false

      if (def.condition === 'stickers_count') {
        progress = tengoCount
        unlocked = tengoCount >= def.threshold
      } else if (def.condition === 'percentage') {
        progress = Math.floor(pct)
        achievementTotal = 100
        unlocked = pct >= def.threshold
      } else if (def.condition === 'team_complete') {
        progress = completedTeams.length
        unlocked = completedTeams.length >= def.threshold
      } else if (def.condition === 'duplicates_count') {
        progress = duplicatesCount
        unlocked = duplicatesCount >= def.threshold
      } else if (def.condition === 'streak_days') {
        progress = streak
        unlocked = streak >= def.threshold
      } else if (def.condition === 'unique_duplicates') {
        progress = duplicatesCount
        unlocked = duplicatesCount >= def.threshold
      }

      const updated: AchievementState = {
        id: def.id,
        progress,
        total: achievementTotal,
        unlocked,
        unlockedAt: unlocked ? new Date().toISOString() : undefined,
      }

      states.value[def.id] = updated
      if (unlocked) newlyUnlocked.push({ ...def, ...updated })
    }

    save()

    if (newlyUnlocked.length > 0) {
      toastQueue.value.push(...newlyUnlocked)
    }
  }

  function clearToast() {
    toastQueue.value.shift()
  }

  return { achievements, pendingToast, unlockedCount, totalCount, load, evaluate, clearToast }
})
