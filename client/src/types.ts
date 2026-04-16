export interface UsagePeriod {
  input: number
  output: number
  cache_write: number
  cache_read: number
  cost: number
  sessions: number
  turns: number
}

export interface DailyEntry extends UsagePeriod {
  date: string
}

export interface ProjectEntry extends UsagePeriod {
  name: string
  fullPath: string
}

export interface ModelEntry extends UsagePeriod {
  model: string
}

export interface SessionEntry {
  sessionId: string
  project: string
  model: string
  startTime: string
  turns: number
  input_tokens: number
  output_tokens: number
  cache_creation_input_tokens: number
  cache_read_input_tokens: number
  cost: number
}

export interface Totals extends UsagePeriod {
  sessions: number
  turns: number
  cacheHitRate: number
  input_tokens: number
  output_tokens: number
  cache_creation_input_tokens: number
  cache_read_input_tokens: number
}

export interface Comparison {
  current: UsagePeriod
  previous: UsagePeriod
}

export interface ApiData {
  totals: Totals
  daily: DailyEntry[]
  projects: ProjectEntry[]
  models: ModelEntry[]
  recentSessions: SessionEntry[]
  comparison: {
    dayOverDay: Comparison
    weekOverWeek: Comparison
  }
}

export interface LimitsConfig {
  monthlyBudget: number | null
  dailyBudget: number | null
}
