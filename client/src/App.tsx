import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, Activity } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { KpiCard } from '@/components/dashboard/KpiCard'
import { LimitsSection } from '@/components/dashboard/LimitsSection'
import { ComparisonCard } from '@/components/dashboard/ComparisonCards'
import { DailyChart } from '@/components/dashboard/DailyChart'
import { TokenBreakdown } from '@/components/dashboard/TokenBreakdown'
import { ProjectsTable } from '@/components/dashboard/ProjectsTable'
import { SessionsTable } from '@/components/dashboard/SessionsTable'
import { cn, fmt, fmtCost, fmtPct, pctChange } from '@/lib/utils'
import type { ApiData, LimitsConfig } from '@/types'

const LIMITS_KEY = 'claude-dashboard-limits'

function loadLimits(): LimitsConfig {
  try {
    return JSON.parse(localStorage.getItem(LIMITS_KEY) || 'null') ?? { monthlyBudget: null, dailyBudget: null }
  } catch {
    return { monthlyBudget: null, dailyBudget: null }
  }
}

function saveLimits(l: LimitsConfig) {
  localStorage.setItem(LIMITS_KEY, JSON.stringify(l))
}

export default function App() {
  const [data, setData] = useState<ApiData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)
  const [limits, setLimits] = useState<LimitsConfig>(loadLimits)
  const [chartMode, setChartMode] = useState<'tokens' | 'cost'>('tokens')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/data')
      if (!res.ok) throw new Error(await res.text())
      setData(await res.json())
      setLastUpdated(new Date().toLocaleTimeString('en-US'))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleLimitsChange = (l: LimitsConfig) => {
    setLimits(l)
    saveLimits(l)
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div role="alert" className="text-center space-y-2">
          <p className="text-red-400 font-medium">Error loading data</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" size="sm" onClick={load}>Try again</Button>
        </div>
      </div>
    )
  }

  const { totals, daily, projects, models, recentSessions, comparison } = data ?? {}

  const todayCost = comparison?.dayOverDay.current.cost ?? 0
  const yesterdayCost = comparison?.dayOverDay.previous.cost ?? 0
  const costChange = pctChange(todayCost, yesterdayCost)

  const todayTokens = comparison
    ? comparison.dayOverDay.current.input + comparison.dayOverDay.current.cache_read +
      comparison.dayOverDay.current.cache_write + comparison.dayOverDay.current.output
    : 0
  const yesterdayTokens = comparison
    ? comparison.dayOverDay.previous.input + comparison.dayOverDay.previous.cache_read +
      comparison.dayOverDay.previous.cache_write + comparison.dayOverDay.previous.output
    : 0
  const tokenChange = pctChange(todayTokens, yesterdayTokens)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/20">
              <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <h1 className="text-sm font-semibold">Claude Usage Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <div aria-live="polite" aria-atomic="true" className="text-xs text-muted-foreground">
              {lastUpdated && `Updated: ${lastUpdated}`}
            </div>
            <Button variant="outline" size="sm" onClick={load} disabled={loading} className="gap-1.5 h-8 text-xs">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              {loading ? 'Refreshing…' : 'Refresh'}
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl space-y-6 px-6 py-6">
        {loading && !data ? (
          <div role="status" aria-live="polite" className="flex h-64 items-center justify-center text-muted-foreground text-sm">
            Loading data…
          </div>
        ) : data && totals ? (
          <>
            {/* KPI Grid */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <KpiCard
                title="All-time Cost"
                value={fmtCost(totals.cost)}
                sub={`${totals.sessions} sessions`}
                valueClassName="text-primary"
              />
              <KpiCard
                title="Cost Today"
                value={fmtCost(todayCost)}
                sub={`${comparison?.dayOverDay.current.turns ?? 0} turns`}
                change={costChange}
                valueClassName="text-blue-400"
              />
              <KpiCard
                title="Cache hit rate"
                value={fmtPct(totals.cacheHitRate)}
                sub="cache read / total ctx"
                valueClassName="text-emerald-400"
              />
              <KpiCard
                title="Output All-time"
                value={fmt(totals.output_tokens)}
                sub="generated tokens"
                valueClassName="text-orange-400"
              />
              <KpiCard
                title="Tokens Today"
                value={fmt(todayTokens)}
                change={tokenChange}
                sub="all types"
                valueClassName="text-amber-400"
              />
              <KpiCard
                title="Sessions"
                value={String(totals.sessions)}
                sub={`${totals.turns} turns total`}
                valueClassName="text-foreground"
              />
            </div>

            {/* Token breakdown */}
            <TokenBreakdown totals={totals} />

            {/* Limits + Comparison */}
            <div className="grid gap-4 lg:grid-cols-3">
              <LimitsSection
                totals={totals}
                daily={daily ?? []}
                limits={limits}
                onLimitsChange={handleLimitsChange}
              />
              <ComparisonCard
                title="Day over day"
                currentLabel="Today"
                previousLabel="Yesterday"
                data={comparison!.dayOverDay}
              />
              <ComparisonCard
                title="Week over week"
                currentLabel="This week"
                previousLabel="Previous"
                data={comparison!.weekOverWeek}
              />
            </div>

            <Separator />

            {/* Charts with toggle */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Usage over time</h2>
                <div role="group" aria-label="Chart mode" className="inline-flex h-8 items-center rounded-lg bg-muted p-1">
                  <button
                    type="button"
                    onClick={() => setChartMode('tokens')}
                    aria-pressed={chartMode === 'tokens'}
                    className={cn('rounded-md px-3 py-1 text-xs font-medium transition-colors', chartMode === 'tokens' ? 'bg-background text-foreground shadow' : 'text-muted-foreground hover:text-foreground')}
                  >Tokens</button>
                  <button
                    type="button"
                    onClick={() => setChartMode('cost')}
                    aria-pressed={chartMode === 'cost'}
                    className={cn('rounded-md px-3 py-1 text-xs font-medium transition-colors', chartMode === 'cost' ? 'bg-background text-foreground shadow' : 'text-muted-foreground hover:text-foreground')}
                  >Cost</button>
                </div>
              </div>
              <DailyChart daily={daily ?? []} mode={chartMode} />
            </div>

            <Separator />

            {/* Tables */}
            <Tabs defaultValue="projects">
              <TabsList>
                <TabsTrigger value="projects">Projects ({projects?.length ?? 0})</TabsTrigger>
                <TabsTrigger value="sessions">Sessions ({recentSessions?.length ?? 0})</TabsTrigger>
                <TabsTrigger value="models">Models ({models?.length ?? 0})</TabsTrigger>
              </TabsList>

              <TabsContent value="projects">
                <ProjectsTable projects={projects ?? []} />
              </TabsContent>

              <TabsContent value="sessions">
                <SessionsTable sessions={recentSessions ?? []} />
              </TabsContent>

              <TabsContent value="models">
                <div className="space-y-2">
                  {models?.map(m => {
                    const totalT = m.input + m.cache_read + m.cache_write + m.output
                    return (
                      <div key={m.model} className="rounded-lg border border-border bg-card p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-sm text-primary">{m.model}</span>
                          <span className="font-semibold">{fmtCost(m.cost)}</span>
                        </div>
                        <div className="mt-2 grid grid-cols-4 gap-4 text-xs text-muted-foreground">
                          <div>Sessions: <span className="text-foreground">{m.sessions}</span></div>
                          <div>Turns: <span className="text-foreground">{m.turns}</span></div>
                          <div>Tokens: <span className="text-foreground">{fmt(totalT)}</span></div>
                          <div>Output: <span className="text-foreground">{fmt(m.output)}</span></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </TabsContent>
            </Tabs>
          </>
        ) : null}
      </main>
    </div>
  )
}
