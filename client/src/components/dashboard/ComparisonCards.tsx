import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { fmtCost, fmt, fmtPct, pctChange } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Comparison } from '@/types'

function Delta({ value }: { value: number | null }) {
  if (value == null) return <span className="text-muted-foreground text-xs">no data</span>
  const positive = value > 0
  const neutral = value === 0
  return (
    <span className={cn(
      'inline-flex items-center gap-0.5 text-xs font-medium',
      positive ? 'text-red-400' : neutral ? 'text-muted-foreground' : 'text-emerald-400'
    )}>
      {positive ? <TrendingUp className="h-3 w-3" /> : neutral ? <Minus className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {value > 0 ? '+' : ''}{value.toFixed(1)}%
    </span>
  )
}

interface ComparisonRowProps {
  label: string
  current: number
  previous: number
  format: (n: number) => string
  invertColors?: boolean
}

function ComparisonRow({ label, current, previous, format, invertColors }: ComparisonRowProps) {
  const change = pctChange(current, previous)
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">{format(previous)}</span>
        <span className="text-xs font-medium">{format(current)}</span>
        <Delta value={change} />
      </div>
    </div>
  )
}

interface ComparisonCardProps {
  title: string
  currentLabel: string
  previousLabel: string
  data: Comparison
}

export function ComparisonCard({ title, currentLabel, previousLabel, data }: ComparisonCardProps) {
  const { current, previous } = data
  const totalCurrentTokens = current.input + current.cache_read + current.cache_write + current.output
  const totalPreviousTokens = previous.input + previous.cache_read + previous.cache_write + previous.output

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center justify-between">
          <span>{title}</span>
          <span className="text-xs font-normal text-muted-foreground">
            {previousLabel} → {currentLabel}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="divide-y divide-border">
        <ComparisonRow label="Cost" current={current.cost} previous={previous.cost} format={fmtCost} />
        <ComparisonRow label="Total Tokens" current={totalCurrentTokens} previous={totalPreviousTokens} format={fmt} />
        <ComparisonRow label="Cache read" current={current.cache_read} previous={previous.cache_read} format={fmt} invertColors />
        <ComparisonRow label="Output" current={current.output} previous={previous.output} format={fmt} />
        <ComparisonRow label="Sessions" current={current.sessions} previous={previous.sessions} format={String} />
        <ComparisonRow label="Turns" current={current.turns} previous={previous.turns} format={String} />
      </CardContent>
    </Card>
  )
}
