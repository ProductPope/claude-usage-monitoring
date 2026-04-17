import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { fmt, fmtCost, fmtDate } from '@/lib/utils'
import type { SessionEntry } from '@/types'

function ModelBadge({ model }: { model: string }) {
  const short = model.replace('claude-', '').replace(/-\d{8,}$/, '')
  const variant = model.includes('opus') ? 'default' : model.includes('sonnet') ? 'blue' : 'success'
  return <Badge variant={variant}>{short}</Badge>
}

function CacheRateBar({ read, total }: { read: number; total: number }) {
  const pct = total > 0 ? (read / total) * 100 : 0
  return (
    <div className="flex items-center gap-2">
      <div
        role="img"
        aria-label={`Cache hit rate: ${pct.toFixed(0)}%`}
        className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary"
      >
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} aria-hidden="true" />
      </div>
      <span className="text-xs text-muted-foreground" aria-hidden="true">{pct.toFixed(0)}%</span>
    </div>
  )
}

export function SessionsTable({ sessions }: { sessions: SessionEntry[] }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">Recent Sessions</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-96 overflow-auto">
          <Table>
            <caption className="sr-only">Recent sessions — model usage, token counts and cost per session</caption>
            <TableHeader>
              <TableRow className="border-t border-border">
                <TableHead>Date</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Model</TableHead>
                <TableHead className="text-right">Turns</TableHead>
                <TableHead className="text-right">Output</TableHead>
                <TableHead>Cache hit</TableHead>
                <TableHead className="text-right">Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map(s => {
                const totalCtx = s.input_tokens + s.cache_creation_input_tokens + s.cache_read_input_tokens
                return (
                  <TableRow key={s.sessionId}>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{fmtDate(s.startTime)}</TableCell>
                    <TableCell className="font-mono text-xs text-blue-400">{s.project || '—'}</TableCell>
                    <TableCell><ModelBadge model={s.model} /></TableCell>
                    <TableCell className="text-right text-muted-foreground">{s.turns}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{fmt(s.output_tokens)}</TableCell>
                    <TableCell>
                      <CacheRateBar read={s.cache_read_input_tokens} total={totalCtx} />
                    </TableCell>
                    <TableCell className="text-right font-semibold">{fmtCost(s.cost)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
