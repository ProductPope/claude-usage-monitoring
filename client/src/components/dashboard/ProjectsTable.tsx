import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import { fmt, fmtCost } from '@/lib/utils'
import type { ProjectEntry } from '@/types'

export function ProjectsTable({ projects }: { projects: ProjectEntry[] }) {
  const maxCost = Math.max(...projects.map(p => p.cost), 0.001)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">Projects</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <caption className="sr-only">Projects — cost and token usage per project</caption>
          <TableHeader>
            <TableRow className="border-t border-border">
              <TableHead>Project</TableHead>
              <TableHead className="text-right">Sessions</TableHead>
              <TableHead className="text-right">Turns</TableHead>
              <TableHead className="text-right">Cache Read</TableHead>
              <TableHead className="text-right">Output</TableHead>
              <TableHead className="text-right">Cost</TableHead>
              <TableHead className="w-32">Share</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map(p => (
              <TableRow key={p.name}>
                <TableCell className="font-mono text-xs text-blue-400">{p.name}</TableCell>
                <TableCell className="text-right text-muted-foreground">{p.sessions}</TableCell>
                <TableCell className="text-right text-muted-foreground">{p.turns}</TableCell>
                <TableCell className="text-right text-muted-foreground">{fmt(p.cache_read)}</TableCell>
                <TableCell className="text-right text-muted-foreground">{fmt(p.output)}</TableCell>
                <TableCell className="text-right font-semibold">{fmtCost(p.cost)}</TableCell>
                <TableCell>
                  <Progress value={(p.cost / maxCost) * 100} className="h-1.5" indicatorClassName="bg-primary" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
