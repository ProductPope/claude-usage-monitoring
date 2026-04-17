import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { fmtCost } from '@/lib/utils'
import { Settings2 } from 'lucide-react'
import type { LimitsConfig, Totals, DailyEntry } from '@/types'

interface LimitsSectionProps {
  totals: Totals
  daily: DailyEntry[]
  limits: LimitsConfig
  onLimitsChange: (l: LimitsConfig) => void
}

function LimitBar({ label, used, limit, colorClass }: { label: string; used: number; limit: number; colorClass: string }) {
  const pct = Math.min((used / limit) * 100, 100)
  const isWarning = pct >= 75
  const isDanger = pct >= 90

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className={isDanger ? 'text-red-400 font-medium' : isWarning ? 'text-amber-400 font-medium' : 'text-foreground'}>
          {fmtCost(used)} / {fmtCost(limit)}
          <span className="ml-2 text-xs text-muted-foreground">({pct.toFixed(1)}%)</span>
        </span>
      </div>
      <Progress
        value={pct}
        indicatorClassName={isDanger ? 'bg-red-500' : isWarning ? 'bg-amber-500' : colorClass}
      />
    </div>
  )
}

export function LimitsSection({ totals, daily, limits, onLimitsChange }: LimitsSectionProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<LimitsConfig>(limits)

  const today = new Date().toISOString().slice(0, 10)
  const todayData = daily.find(d => d.date === today)
  const todayCost = todayData?.cost ?? 0

  const thisMonthKey = today.slice(0, 7)
  const monthCost = daily
    .filter(d => d.date.startsWith(thisMonthKey))
    .reduce((acc, d) => acc + d.cost, 0)

  const daysIntoMonth = new Date().getDate()
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()
  const burnRate = daysIntoMonth > 0 ? monthCost / daysIntoMonth : 0
  const projectedMonthly = burnRate * daysInMonth

  const save = () => {
    onLimitsChange(draft)
    setEditing(false)
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground">Budget Limits</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => setEditing(e => !e)} className="h-7 gap-1.5 text-xs">
            <Settings2 className="h-3.5 w-3.5" />
            {editing ? 'Cancel' : 'Set'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {editing ? (
          <div className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="monthly-budget" className="text-xs text-muted-foreground">Monthly limit ($)</label>
              <Input
                id="monthly-budget"
                type="number"
                placeholder="e.g. 50"
                value={draft.monthlyBudget ?? ''}
                onChange={e => setDraft(d => ({ ...d, monthlyBudget: e.target.value ? Number(e.target.value) : null }))}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="daily-budget" className="text-xs text-muted-foreground">Daily limit ($)</label>
              <Input
                id="daily-budget"
                type="number"
                placeholder="e.g. 5"
                value={draft.dailyBudget ?? ''}
                onChange={e => setDraft(d => ({ ...d, dailyBudget: e.target.value ? Number(e.target.value) : null }))}
              />
            </div>
            <Button size="sm" onClick={save} className="w-full h-8 text-xs">Save</Button>
          </div>
        ) : (
          <>
            {limits.dailyBudget ? (
              <LimitBar label="Today" used={todayCost} limit={limits.dailyBudget} colorClass="bg-blue-500" />
            ) : (
              <div className="rounded-md border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
                No daily limit — click &ldquo;Set&rdquo;
              </div>
            )}
            {limits.monthlyBudget ? (
              <LimitBar label={`This month (${thisMonthKey})`} used={monthCost} limit={limits.monthlyBudget} colorClass="bg-primary" />
            ) : (
              <div className="rounded-md border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
                No monthly limit — click &ldquo;Set&rdquo;
              </div>
            )}
            <div className="rounded-md bg-muted/40 p-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Burn rate (daily avg.)</span>
                <span className="font-medium">{fmtCost(burnRate)}/day</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Monthly forecast</span>
                <span className="font-medium">{fmtCost(projectedMonthly)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cost this month</span>
                <span className="font-medium">{fmtCost(monthCost)}</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
