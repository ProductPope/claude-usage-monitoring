import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { fmt, fmtPct } from '@/lib/utils'
import type { Totals } from '@/types'

interface Segment {
  label: string
  value: number
  color: string
  bgColor: string
}

export function TokenBreakdown({ totals }: { totals: Totals }) {
  const total = totals.input_tokens + totals.cache_creation_input_tokens +
    totals.cache_read_input_tokens + totals.output_tokens

  if (!total) return null

  const segments: Segment[] = [
    { label: 'Fresh Input', value: totals.input_tokens, color: 'bg-blue-400', bgColor: 'bg-blue-400/20 text-blue-400' },
    { label: 'Cache Write', value: totals.cache_creation_input_tokens, color: 'bg-amber-400', bgColor: 'bg-amber-400/20 text-amber-400' },
    { label: 'Cache Read', value: totals.cache_read_input_tokens, color: 'bg-emerald-400', bgColor: 'bg-emerald-400/20 text-emerald-400' },
    { label: 'Output', value: totals.output_tokens, color: 'bg-orange-400', bgColor: 'bg-orange-400/20 text-orange-400' },
  ]

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">Token Breakdown (all-time)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          role="img"
          aria-label={`Token breakdown: ${segments.map(s => `${s.label} ${fmtPct((s.value / total) * 100)}`).join(', ')}`}
          className="flex h-3 w-full overflow-hidden rounded-full gap-0.5"
        >
          {segments.map(s => (
            <div
              key={s.label}
              className={s.color}
              style={{ width: `${(s.value / total) * 100}%` }}
              aria-hidden="true"
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {segments.map(s => (
            <div key={s.label} className={`rounded-md p-2.5 ${s.bgColor.split(' ')[0]}`}>
              <div className={`text-xs font-medium ${s.bgColor.split(' ')[1]}`}>{s.label}</div>
              <div className="mt-1 text-base font-bold text-foreground">{fmtPct((s.value / total) * 100)}</div>
              <div className="text-xs text-muted-foreground">{fmt(s.value)}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
