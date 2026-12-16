import { ArrowUpRight, CalendarClock, History } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Legend } from '@/components/charts/Charts'
import { CHART } from '@/components/charts/theme'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, Skeleton } from '@/components/ui/misc'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { classLabel, formatDate, formatDateTime, formatPct, fullName, parseDate } from '@/lib/utils'

export function CardLink({ to, children = 'View all' }) {
  return (
    <Link to={to} className="flex shrink-0 items-center gap-0.5 text-[13px] font-medium text-primary hover:underline">
      {children}
      <ArrowUpRight className="size-3.5" />
    </Link>
  )
}

export function ChartSkeleton({ height = 240 }) {
  return <Skeleton className="w-full" style={{ height }} />
}

export function UpcomingExams({ query }) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>Upcoming examinations</CardTitle>
          <CardDescription>Scheduled for the rest of the year</CardDescription>
        </div>
        <CardLink to="/examinations">Schedule</CardLink>
      </CardHeader>
      <CardContent className="flex-1">
        <QueryState
          query={query}
          skeleton={<TableSkeleton rows={3} cols={1} />}
          isEmpty={(d) => !d.length}
          empty={{ icon: CalendarClock, title: 'No upcoming exams' }}
          errorCompact
        >
          {(exams) => (
            <ol className="space-y-1">
              {exams.map((e) => {
                const d = parseDate(e.start_date)
                return (
                  <li key={e.exam_id}>
                    <Link to="/examinations" className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted">
                      <span className="flex w-11 shrink-0 flex-col items-center rounded-md border py-1 leading-none">
                        <span className="text-[10px] font-medium text-muted-foreground uppercase">
                          {d.toLocaleString('en-IN', { month: 'short' })}
                        </span>
                        <span className="mt-0.5 text-base font-semibold tabular-nums">{d.getDate()}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{e.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          Grades {e.applicable_grades} · until {formatDate(e.end_date)}
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          )}
        </QueryState>
      </CardContent>
    </Card>
  )
}

export function RecentAdmissions({ query }) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div>
          <CardTitle>Recent admissions</CardTitle>
          <CardDescription>Newest students on the roll</CardDescription>
        </div>
        <CardLink to="/students">All students</CardLink>
      </CardHeader>
      <QueryState query={query} skeleton={<TableSkeleton rows={5} cols={3} />} isEmpty={(d) => !d.items.length} empty={{ title: 'No students yet' }}>
        {(page) => (
          <Table>
            <THead>
              <TR>
                <TH>Student</TH>
                <TH>Class</TH>
                <TH className="max-sm:hidden">Admission no.</TH>
                <TH className="text-right">Admitted</TH>
              </TR>
            </THead>
            <TBody>
              {page.items.map((s) => (
                <TR key={s.student_id} className="hover:bg-muted/50">
                  <TD>
                    <Link to={`/students/${s.student_id}`} className="flex items-center gap-2.5 font-medium hover:text-primary">
                      <Avatar name={fullName(s)} className="size-7 text-[11px]" />
                      {fullName(s)}
                    </Link>
                  </TD>
                  <TD>{classLabel(s.class_id, true)}</TD>
                  <TD className="text-muted-foreground max-sm:hidden">{s.admission_no}</TD>
                  <TD className="text-right text-muted-foreground tabular-nums">{formatDate(s.admission_date)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </QueryState>
    </Card>
  )
}

const ACTIONS = {
  create: 'added',
  update: 'updated',
  deactivate: 'deactivated',
  delete: 'deleted',
  mark: 'marked attendance for',
  payment: 'recorded a payment on',
  reassign_teacher: 'reassigned the teacher of',
  create_schedule: 'created the fee schedule for',
  change_plan: 'changed the payment plan of',
}

/** Where a change can be seen, or null when there is no page for it. */
function activityLink({ entity, entity_id: id }) {
  const [classId, date] = id.split(':')
  if (/^S\d+$/.test(id)) return `/students/${id}${entity === 'fee' ? '?tab=fees' : ''}`
  if (entity === 'teacher') return `/teachers/${id}`
  if (entity === 'class') return `/classes/${id}`
  if (entity === 'attendance' && date) return `/attendance?class_id=${classId}&date=${date}`
  if (entity === 'fee') return '/fees?tab=history'
  if (entity === 'fee_structure') return '/fees?tab=structure'
  if (entity === 'feedback') return '/feedback'
  return null
}

function ActivityTarget({ log }) {
  const to = log.action === 'delete' ? null : activityLink(log)
  const label = log.entity_id.replace(/^C(\d+)([A-Z]):/, (_, g, s) => `Class ${Number(g)}${s}, `)
  return to ? (
    <Link to={to} className="font-medium text-primary hover:underline">
      {label}
    </Link>
  ) : (
    <span className="font-medium">{label}</span>
  )
}

export function RecentActivity({ query }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Changes to school records, including those made through the assistant</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <QueryState
          query={query}
          skeleton={<TableSkeleton rows={4} cols={2} />}
          isEmpty={(d) => !d.length}
          empty={{ icon: History, title: 'No recent changes', description: 'Admissions, attendance, payments and edits will appear here.' }}
          errorCompact
        >
          {(logs) => (
            <ol className="divide-y">
              {logs.map((l) => (
                <li key={l.log_id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary-muted" />
                  <p className="min-w-0 flex-1 leading-snug">
                    <span className="font-medium">{l.actor}</span> {ACTIONS[l.action] ?? l.action} {l.entity.replace('_', ' ')}{' '}
                    <ActivityTarget log={l} />
                    {l.source === 'chatbot' && (
                      <Badge tone="primary" className="ml-2 align-middle">
                        via Assistant
                      </Badge>
                    )}
                  </p>
                  <time className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatDateTime(l.timestamp)}</time>
                </li>
              ))}
            </ol>
          )}
        </QueryState>
      </CardContent>
    </Card>
  )
}

export function TrendLegend({ overall }) {
  return (
    <Legend
      items={[
        { label: `Daily attendance${overall != null ? ` (term avg ${formatPct(overall)})` : ''}`, color: CHART.primary },
        { label: '75% threshold', color: CHART.amber, dashed: true },
      ]}
    />
  )
}
