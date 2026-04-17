import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { fmt, fmtCost } from '@/lib/utils'
import type { DailyEntry } from '@/types'

interface DailyChartProps {
  daily: DailyEntry[]
  mode: 'tokens' | 'cost'
}

const COLORS = {
  input: '#58a6ff',
  cache_write: '#d29922',
  cache_read: '#3fb950',
  output: '#f0883e',
}

export function DailyChart({ daily, mode }: DailyChartProps) {
  const last30 = daily.slice(-30)

  const data = last30.map(d => ({
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    'Fresh input': mode === 'tokens' ? d.input : undefined,
    'Cache write': mode === 'tokens' ? d.cache_write : undefined,
    'Cache read': mode === 'tokens' ? d.cache_read : undefined,
    'Output': mode === 'tokens' ? d.output : undefined,
    'Cost': mode === 'cost' ? d.cost : undefined,
  }))

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">
          {mode === 'tokens' ? 'Daily tokens' : 'Daily cost'} (last 30 days)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div role="img" aria-label={`Bar chart: ${mode === 'tokens' ? 'daily token usage' : 'daily cost'} for the last 30 days`}>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(216 34% 17%)" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: '#7d8590' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#7d8590' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={v => mode === 'tokens' ? fmt(v) : fmtCost(v)}
            />
            <Tooltip
              contentStyle={{ background: 'hsl(222 47% 9%)', border: '1px solid hsl(216 34% 17%)', borderRadius: '8px', fontSize: '12px' }}
              labelStyle={{ color: '#e6edf3' }}
              itemStyle={{ color: '#7d8590' }}
              formatter={(v: number, name: string) => [mode === 'tokens' ? fmt(v) : fmtCost(v), name]}
            />
            {mode === 'tokens' ? (
              <>
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Fresh input" stackId="a" fill={COLORS.input} radius={[0,0,0,0]} />
                <Bar dataKey="Cache write" stackId="a" fill={COLORS.cache_write} />
                <Bar dataKey="Cache read" stackId="a" fill={COLORS.cache_read} />
                <Bar dataKey="Output" stackId="a" fill={COLORS.output} radius={[3,3,0,0]} />
              </>
            ) : (
              <Bar dataKey="Cost" fill="#d2a8ff" radius={[3,3,0,0]} />
            )}
          </BarChart>
        </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
