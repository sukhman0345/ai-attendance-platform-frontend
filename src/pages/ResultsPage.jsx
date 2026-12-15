import { Award, Percent, Trophy, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GradeDistributionChart, SubjectAveragesChart } from '@/components/charts/Charts'
import { PageHeader } from '@/components/common/PageHeader'
import { ClassSelect, GradeSelect, SubjectSelect } from '@/components/common/Selects'
import { StatCard } from '@/components/common/StatCard'
import { ErrorState, QueryState, TableSkeleton } from '@/components/common/States'
import { GradeBadge } from '@/components/common/StatusBadge'
import { ChartSkeleton } from '@/components/dashboard/DashboardCards'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { useApi } from '@/hooks/useApi'
import { useQueryParams } from '@/hooks/useQueryParams'
import { classLabel, formatPct } from '@/lib/utils'
import { examService } from '@/services/examService'

export default function ResultsPage() {
  const [q, setQ] = useQueryParams({ exam_id: '', grade: '', class_id: '', subject_id: '' })
  const exams = useApi((signal) => examService.list({ status: 'completed' }, { signal }), [])
  const scope = { exam_id: q.exam_id, grade: q.class_id ? '' : q.grade, class_id: q.class_id }
  const summary = useApi((signal) => examService.summary(scope, { signal }), [q.exam_id, q.grade, q.class_id])
  const top = useApi((signal) => examService.topStudents({ ...scope, subject_id: q.subject_id, limit: 10 }, { signal }), [q.exam_id, q.grade, q.class_id, q.subject_id])
  const s = summary.data

  return (
    <>
      <PageHeader title="Results" description={s ? `${s.exam.name} · ${s.scope}` : 'Exam performance'} />

      <Card className="mb-4 flex flex-col gap-2 p-3 sm:flex-row sm:flex-wrap">
        <Select value={q.exam_id || s?.exam.exam_id || ''} onChange={(e) => setQ({ exam_id: e.target.value })} className="sm:w-56" aria-label="Exam">
          {exams.data?.map((e) => (
            <option key={e.exam_id} value={e.exam_id}>
              {e.name}
            </option>
          ))}
        </Select>
        <GradeSelect value={q.grade} onChange={(v) => setQ({ grade: v, class_id: '' })} allLabel="Whole school" className="sm:w-40" aria-label="Grade" />
        <ClassSelect value={q.class_id} grade={q.grade} onChange={(v) => setQ({ class_id: v })} allLabel={q.grade ? 'All sections' : 'All classes'} className="sm:w-44" aria-label="Class" />
      </Card>

      {summary.error && !s ? (
        <Card>
          <ErrorState error={summary.error} onRetry={summary.reload} />
        </Card>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Average score" icon={Percent} loading={!s} value={s && formatPct(s.average_pct)} hint={s && `${s.students} students`} />
            <StatCard label="Pass rate" icon={Award} tone="info" loading={!s} value={s && formatPct(s.pass_rate)} hint="33% or more overall" />
            <StatCard label="Highest" icon={Trophy} tone="primary" loading={!s} value={s && formatPct(s.highest_pct)} hint={s && `Lowest ${formatPct(s.lowest_pct)}`} />
            <StatCard label="Absent papers" icon={Users} tone="warning" loading={!s} value={s?.absent_papers} hint="Counted as zero" />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Grade distribution</CardTitle>
                  <CardDescription>Students by overall grade (CBSE bands)</CardDescription>
                </div>
              </CardHeader>
              <CardContent>{s ? <GradeDistributionChart distribution={s.grade_distribution} /> : <ChartSkeleton height={220} />}</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Subject averages</CardTitle>
                  <CardDescription>Average percentage per subject</CardDescription>
                </div>
              </CardHeader>
              <CardContent>{s ? <SubjectAveragesChart subjects={s.subjects} /> : <ChartSkeleton height={220} />}</CardContent>
            </Card>
          </div>
        </>
      )}

      <Card className="mt-4">
        <CardHeader className="flex-col sm:flex-row sm:items-center">
          <div>
            <CardTitle>Top performers</CardTitle>
            <CardDescription>{top.data ? `${top.data.exam.name} · ${top.data.scope}${top.data.subject_name ? ` · ${top.data.subject_name}` : ''}` : ' '}</CardDescription>
          </div>
          <SubjectSelect value={q.subject_id} onChange={(v) => setQ({ subject_id: v })} allLabel="All subjects" className="sm:w-48" aria-label="Subject" />
        </CardHeader>
        <QueryState query={top} skeleton={<TableSkeleton rows={10} />} isEmpty={(d) => !d.students.length} empty={{ title: 'No results for this selection' }}>
          {(d) => (
            <Table>
              <THead>
                <TR>
                  <TH className="w-14">Rank</TH>
                  <TH>Student</TH>
                  <TH className="max-sm:hidden">Class</TH>
                  <TH className="text-right">Marks</TH>
                  <TH className="text-right">Score</TH>
                  <TH>Grade</TH>
                </TR>
              </THead>
              <TBody>
                {d.students.map((r) => (
                  <TR key={r.student_id}>
                    <TD className="font-semibold tabular-nums">{r.rank}</TD>
                    <TD>
                      <Link to={`/students/${r.student_id}`} className="font-medium hover:text-primary">
                        {r.student_name}
                      </Link>
                    </TD>
                    <TD className="max-sm:hidden">{classLabel(r.class_id, true)}</TD>
                    <TD className="text-right text-muted-foreground tabular-nums">
                      {r.marks_obtained}/{r.max_marks}
                    </TD>
                    <TD className="text-right font-medium tabular-nums">{formatPct(r.percentage)}</TD>
                    <TD>
                      <GradeBadge grade={r.grade} />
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
