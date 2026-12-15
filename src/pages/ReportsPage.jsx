import { Download, MailWarning } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { ParentEmailDialog } from '@/components/notifications/ParentEmailDialog'
import { GradeSelect } from '@/components/common/Selects'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { AttendancePct } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Tooltip } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useApi } from '@/hooks/useApi'
import { useQueryParams } from '@/hooks/useQueryParams'
import { classLabel, downloadCSV, formatINR, formatPct } from '@/lib/utils'
import { reportService } from '@/services/reportService'

const studentCell = (r) => (
  <>
    <Link to={`/students/${r.student_id}`} className="font-medium hover:text-primary">
      {r.student_name}
    </Link>
    <span className="block text-xs text-muted-foreground">{classLabel(r.class_id, true)}</span>
  </>
)

/** Each report: loader, description, columns (for the table and the CSV export). */
const REPORTS = {
  low: {
    label: 'Low attendance',
    description: 'Students below 75% attendance this term, lowest first.',
    load: (grade, opts) => reportService.lowAttendance({ grade, limit: 1000 }, opts),
    columns: [
      { key: 'student_name', label: 'Student', render: studentCell },
      { key: 'attendance_pct', label: 'Attendance', align: 'right', render: (r) => <AttendancePct value={r.attendance_pct} /> },
      { key: 'days_absent', label: 'Days absent', align: 'right' },
      { key: 'parent_name', label: 'Parent', hide: 'max-md:hidden' },
      { key: 'parent_phone', label: 'Phone', hide: 'max-md:hidden' },
      { key: 'email_action', label: '', align: 'right', csv: () => undefined, action: 'email' },
    ],
  },
  declining: {
    label: 'Declining',
    description: 'Attendance in the last 20 school days compared with earlier in the term (drop of 15+ points).',
    load: (grade, opts) => reportService.declining({ grade, limit: 1000 }, opts),
    columns: [
      { key: 'student_name', label: 'Student', render: studentCell },
      { key: 'earlier_pct', label: 'Earlier', align: 'right', render: (r) => formatPct(r.earlier_pct) },
      { key: 'recent_pct', label: 'Recent', align: 'right', render: (r) => <AttendancePct value={r.recent_pct} /> },
      { key: 'drop', label: 'Drop', align: 'right', render: (r) => <span className="font-medium text-danger">−{r.drop} pts</span> },
    ],
  },
  absentees: {
    label: 'Frequent absentees',
    description: 'Five or more absences in the last 20 school days, with absence streaks.',
    load: (grade, opts) => reportService.frequentAbsentees({ grade, limit: 1000 }, opts),
    columns: [
      { key: 'student_name', label: 'Student', render: studentCell },
      { key: 'absences_in_window', label: 'Absences (20 days)', align: 'right' },
      { key: 'longest_absence_streak', label: 'Longest streak', align: 'right', hide: 'max-sm:hidden' },
      {
        key: 'currently_absent_streak',
        label: 'Current streak',
        align: 'right',
        render: (r) => (r.currently_absent_streak > 0 ? <Badge tone="danger">{r.currently_absent_streak} days</Badge> : '—'),
      },
    ],
  },
  risk: {
    label: 'At risk',
    description: 'Students flagged for low attendance, overdue fees and/or below 40% in the latest exam.',
    load: (grade, opts) => reportService.atRisk({ grade, limit: 1000 }, opts),
    columns: [
      { key: 'student_name', label: 'Student', render: studentCell },
      {
        key: 'reasons',
        label: 'Reasons',
        render: (r) => (
          <div className="flex flex-wrap gap-1">
            {r.reasons.map((x) => (
              <Badge key={x} tone={x.startsWith('attendance') ? 'danger' : x.startsWith('overdue') ? 'warning' : 'info'}>
                {x}
              </Badge>
            ))}
          </div>
        ),
        csv: (r) => r.reasons.join('; '),
      },
      { key: 'attendance_pct', label: 'Attendance', align: 'right', hide: 'max-md:hidden', render: (r) => <AttendancePct value={r.attendance_pct} /> },
      { key: 'overdue_amount', label: 'Overdue', align: 'right', hide: 'max-md:hidden', render: (r) => (r.overdue_amount ? formatINR(r.overdue_amount) : '—') },
    ],
  },
  classes: {
    label: 'By class',
    description: 'Term attendance and number of students below 75% in each section.',
    load: (grade, opts) => reportService.classAttendance({ grade }, opts),
    columns: [
      { key: 'class_name', label: 'Class', render: (r) => <Link to={`/classes/${r.class_id}`} className="font-medium hover:text-primary">{r.class_name}</Link> },
      { key: 'students', label: 'Students', align: 'right' },
      { key: 'attendance_pct', label: 'Attendance', align: 'right', render: (r) => <AttendancePct value={r.attendance_pct} threshold={85} /> },
      { key: 'below_threshold', label: 'Below 75%', align: 'right', render: (r) => (r.below_threshold ? <Badge tone="danger">{r.below_threshold}</Badge> : '0') },
    ],
  },
}

export default function ReportsPage() {
  const [q, setQ] = useQueryParams({ tab: 'low', grade: '' })
  const report = REPORTS[q.tab] ?? REPORTS.low
  const query = useApi((signal) => report.load(q.grade, { signal }), [q.tab, q.grade])
  const [emailing, setEmailing] = useState(null)
  const columns = report.columns
  const exportColumns = columns.filter((c) => !c.action)

  const exportCsv = () =>
    downloadCSV(
      `${report.label.toLowerCase().replace(/\s+/g, '-')}${q.grade ? `-grade-${q.grade}` : ''}.csv`,
      query.data.map((r) => ({ ...r, ...Object.fromEntries(exportColumns.filter((c) => c.csv).map((c) => [c.key, c.csv(r)])) })),
      [{ key: 'student_id', label: 'Student ID' }, ...exportColumns.map((c) => ({ key: c.key, label: c.label }))].filter(
        (c) => q.tab !== 'classes' || c.key !== 'student_id',
      ),
    )

  return (
    <>
      <PageHeader title="Reports" description="Attendance intelligence and follow-up lists, computed from school records" />
      <Card>
        <Tabs value={q.tab} onValueChange={(tab) => setQ({ tab })}>
          <div className="flex flex-col gap-3 px-5 pt-3 lg:flex-row lg:items-end lg:justify-between">
            <TabsList className="border-0 lg:border-b">
              {Object.entries(REPORTS).map(([k, r]) => (
                <TabsTrigger key={k} value={k}>
                  {r.label}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="flex gap-2 pb-2">
              <GradeSelect value={q.grade} onChange={(v) => setQ({ grade: v })} className="w-36" aria-label="Grade" />
              <Button variant="outline" onClick={exportCsv} disabled={!query.data?.length}>
                <Download /> Export CSV
              </Button>
            </div>
          </div>
          <TabsContent value={q.tab} className="pt-0">
            <p className="border-t px-5 py-2.5 text-[13px] text-muted-foreground">
              {report.description}
              {query.data && <span className="font-medium text-foreground"> {query.data.length} {q.tab === 'classes' ? 'classes' : 'students'}.</span>}
            </p>
            <QueryState query={query} skeleton={<TableSkeleton rows={8} />} isEmpty={(d) => !d.length} empty={{ title: 'Nobody on this list', description: 'No students match this report for the selected grade.' }}>
              {(rows) => (
                <Table>
                  <THead>
                    <TR>
                      {columns.map((c) => (
                        <TH key={c.key} className={`${c.align === 'right' ? 'text-right' : ''} ${c.hide ?? ''}`}>
                          {c.label}
                        </TH>
                      ))}
                    </TR>
                  </THead>
                  <TBody>
                    {rows.map((r) => (
                      <TR key={r.student_id ?? r.class_id} className="hover:bg-muted/50">
                        {columns.map((c) => (
                          <TD key={c.key} className={`${c.align === 'right' ? 'text-right tabular-nums' : ''} ${c.hide ?? ''}`}>
                            {c.action === 'email' ? (
                              <Tooltip content="Email parent about attendance">
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label={`Email ${r.student_name}'s parent`}
                                  onClick={() => setEmailing(r)}
                                >
                                  <MailWarning />
                                </Button>
                              </Tooltip>
                            ) : c.render ? (
                              c.render(r)
                            ) : (
                              r[c.key]
                            )}
                          </TD>
                        ))}
                      </TR>
                    ))}
                  </TBody>
                </Table>
              )}
            </QueryState>
          </TabsContent>
        </Tabs>
      </Card>
      <ParentEmailDialog
        studentId={emailing?.student_id}
        studentName={emailing?.student_name}
        open={Boolean(emailing)}
        onOpenChange={(o) => !o && setEmailing(null)}
      />
    </>
  )
}
