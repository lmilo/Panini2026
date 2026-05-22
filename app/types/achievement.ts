export type AchievementCondition = 'stickers_count' | 'team_complete' | 'duplicates_count' | 'percentage' | 'streak_days' | 'unique_duplicates'

export interface AchievementDefinition {
  id: string
  title: string
  description: string
  icon: string
  condition: AchievementCondition
  threshold: number
}

export interface AchievementState {
  id: string
  progress: number
  total: number
  unlocked: boolean
  unlockedAt?: string
}

export interface Achievement extends AchievementDefinition, AchievementState {}
