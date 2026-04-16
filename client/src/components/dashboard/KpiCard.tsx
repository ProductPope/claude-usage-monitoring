import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface KpiCardProps {
  title: string
  value: string
  sub?: string
  change?: number | null
  valueClassName?: string
}

export function KpiCard({ title, value, sub, change, valueClassName }: KpiCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={cn('text-2xl font-bold tracking-tight', valueClassName)}>
          {value}
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
          {change != null && (
            <span className={cn(
              'inline-flex items-center gap-0.5 text-xs font-medium',
              change > 0 ? 'text-red-400' : change < 0 ? 'text-emerald-400' : 'text-muted-foreground'
            )}>
              {change > 0 ? <TrendingUp className="h-3 w-3" /> : change < 0 ? <TrendingDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
              {change > 0 ? '+' : ''}{change.toFixed(1)}% vs yesterday
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
