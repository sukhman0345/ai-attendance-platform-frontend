import { ArrowUpRight, CalendarClock, ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Card } from '@/components/ui/card'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { useApi } from '@/hooks/useApi'
import { formatDate, parseDate, toISODate } from '@/lib/utils'
import { examService } from '@/services/examService'

const TYPE = { unit_test: 'Unit test', term: 'Term exam', pre_board: 'Pre-board', board: 'Board exam' }

export default function ExaminationsPage() {
  const query = useApi((signal) => examService.list(null, { signal }), [])
  const exams = query.data
  const today = toISODate(new Date())
  const next = exams?.find((e) => e.status === 'scheduled' && e.start_date >= today)
  const days = next ? Math.ceil((parseDate(next.start_date) - parseDate(today)) / 86400000) : null

  return (
    <>
      <PageHeader title="Examinations" description="Assessment schedule for the academic year" />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Completed" icon={ClipboardList} tone="neutral" loading={!exams} value={exams?.filter((e) => e.status === 'completed').length} hint="Results available" to="/results" />
        <StatCard label="Scheduled" icon={CalendarClock} loading={!exams} value={exams?.filter((e) => e.status === 'scheduled').length} hint="Rest of the year" />
        <StatCard
          className="col-span-2 lg:col-span-1"
          label="Next exam"
          icon={CalendarClock}
          tone="info"
          loading={!exams}
          value={next ? next.name : '—'}
          hint={next ? `${formatDate(next.start_date)} · in ${days} day${days === 1 ? '' : 's'}` : 'None scheduled'}
        />
      </div>
      <Card>
        <QueryState query={query} skeleton={<TableSkeleton rows={6} />} isEmpty={(d) => !d.length} empty={{ title: 'No exams scheduled' }}>
          {(rows) => (
            <Table>
              <THead>
                <TR>
                  <TH>Examination</TH>
                  <TH className="max-md:hidden">Type</TH>
                  <TH>Dates</TH>
                  <TH className="max-sm:hidden">Grades</TH>
                  <TH className="text-right max-sm:hidden">Max marks</TH>
                  <TH>Status</TH>
                  <TH />
                </TR>
              </THead>
              <TBody>
                {rows.map((e) => (
                  <TR key={e.exam_id}>
                    <TD>
                      <span className="font-medium">{e.name}</span>
                      <span className="block text-xs text-muted-foreground">{e.exam_id}</span>
                    </TD>
                    <TD className="max-md:hidden">{TYPE[e.exam_type] ?? e.exam_type}</TD>
                    <TD className="whitespace-nowrap tabular-nums">
                      {formatDate(e.start_date)}
                      <span className="block text-xs text-muted-foreground">to {formatDate(e.end_date)}</span>
                    </TD>
                    <TD className="max-sm:hidden">{e.applicable_grades}</TD>
                    <TD className="text-right tabular-nums max-sm:hidden">{e.max_marks}</TD>
                    <TD>
                      <StatusBadge status={e.status} />
                    </TD>
                    <TD className="text-right">
                      {e.status === 'completed' && (
                        <Link to={`/results?exam_id=${e.exam_id}`} className="inline-flex items-center gap-0.5 text-[13px] font-medium whitespace-nowrap text-primary hover:underline">
                          Results <ArrowUpRight className="size-3.5" />
                        </Link>
                      )}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </QueryState>
      </Card>
    </>
  )
}
