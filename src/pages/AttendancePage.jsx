import { CalendarCheck, CheckCheck, ClipboardList, Pencil, TrendingDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusPicker } from '@/components/attendance/StatusPicker'
import { ClassAttendanceChart, Legend } from '@/components/charts/Charts'
import { CHART } from '@/components/charts/theme'
import { PageHeader } from '@/components/common/PageHeader'
import { ClassSelect, GradeSelect } from '@/components/common/Selects'
import { StatCard } from '@/components/common/StatCard'
import { EmptyState, QueryState, TableSkeleton } from '@/components/common/States'
import { StatusBadge } from '@/components/common/StatusBadge'
import { CardLink, ChartSkeleton } from '@/components/dashboard/DashboardCards'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { useDataVersion } from '@/context/DataVersionContext'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { useApi } from '@/hooks/useApi'
import { useQueryParams } from '@/hooks/useQueryParams'
import { classLabel, formatLongDate, formatNumber, formatPct, toISODate } from '@/lib/utils'
import { attendanceService } from '@/services/attendanceService'
import { dashboardService } from '@/services/dashboardService'

export default function AttendancePage() {
  const [q, setQ] = useQueryParams({ class_id: 'C01A', date: '', grade: '' })
  const summary = useApi((signal) => dashboardService.summary({ signal }), [])
  const overview = useApi((signal) => attendanceService.classOverview({ grade: q.grade }, { signal }), [q.grade])
  const s = summary.data
  const lowest = overview.data?.reduce((a, b) => (a.attendance_pct < b.attendance_pct ? a : b))

  return (
    <>
      <PageHeader title="Attendance" description="Daily registers and attendance statistics" />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Latest day" icon={CalendarCheck} loading={!s} value={s && formatPct(s.latest_day_attendance_pct)} hint={s && formatLongDate(s.latest_attendance_date)} />
        <StatCard label="Term average" icon={ClipboardList} tone="info" loading={!s} value={s && formatPct(s.overall_attendance_pct)} hint="All marked school days" to="/reports?tab=classes" />
        <StatCard label={`Below ${s?.attendance_threshold ?? 75}%`} icon={TrendingDown} tone="danger" loading={!s} value={s && formatNumber(s.students_below_attendance_threshold)} hint="Students needing follow-up" to="/reports?tab=low" />
        <StatCard
          label="Lowest class"
          icon={TrendingDown}
          tone="warning"
          loading={!overview.data}
          value={lowest && classLabel(lowest.class_id, true)}
          hint={lowest && formatPct(lowest.attendance_pct)}
          to={lowest && `/classes/${lowest.class_id}`}
        />
      </div>

      <DailyRegister classId={q.class_id} date={q.date} onChange={setQ} />

      <Card className="mt-4">
        <CardHeader>
          <div>
            <CardTitle>Attendance by class</CardTitle>
            <CardDescription>Term attendance per section</CardDescription>
          </div>
          <GradeSelect value={q.grade} onChange={(v) => setQ({ grade: v })} className="w-36" aria-label="Grade" />
        </CardHeader>
        <CardContent>
          {overview.data ? (
            <>
              <ClassAttendanceChart rows={overview.data} />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <Legend
                  items={[
                    { label: '85% and above', color: CHART.primary },
                    { label: 'Below 85%', color: CHART.amber },
                    { label: '75% threshold', color: CHART.amber, dashed: true },
                  ]}
                />
                <CardLink to="/reports?tab=classes">Class report</CardLink>
              </div>
            </>
          ) : (
            <ChartSkeleton height={260} />
          )}
        </CardContent>
      </Card>
    </>
  )
}

function DailyRegister({ classId, date, onChange }) {
  const { role } = useSession()
  const { bump } = useDataVersion()
  const toast = useToast()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({})
  const [saving, setSaving] = useState(false)
  const today = toISODate(new Date())
  const query = useApi((signal) => attendanceService.classDay(classId, date || undefined, { signal }), [classId, date], {
    enabled: Boolean(classId),
  })
  const day = query.data

  useEffect(() => setEditing(false), [classId, date])

  const startEditing = () => {
    setDraft(Object.fromEntries(day.rows.map((r) => [r.student_id, r.status ?? 'present'])))
    setEditing(true)
  }

  const save = async () => {
    setSaving(true)
    try {
      const res = await attendanceService.mark({
        class_id: day.class_id,
        date: day.date,
        records: Object.entries(draft).map(([student_id, status]) => ({ student_id, status })),
      })
      toast.success('Attendance saved', `${classLabel(res.class_id, true)} · ${res.created} new, ${res.updated} updated`)
      setEditing(false)
      bump()
    } catch (err) {
      toast.error('Attendance not saved', err.message)
    } finally {
      setSaving(false)
    }
  }

  const counts = editing
    ? Object.values(draft).reduce((acc, s) => ({ ...acc, [s]: (acc[s] ?? 0) + 1 }), {})
    : day?.counts ?? {}

  return (
    <Card>
      <CardHeader className="flex-col sm:flex-row sm:items-center">
        <div>
          <CardTitle>Daily register</CardTitle>
          <CardDescription>{day ? formatLongDate(day.date) : 'Select a class and date'}</CardDescription>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <ClassSelect value={classId} onChange={(v) => onChange({ class_id: v })} allLabel={null} className="w-full sm:w-44" aria-label="Class" />
          <Input type="date" max={today} value={date || day?.date || ''} onChange={(e) => onChange({ date: e.target.value })} className="w-full sm:w-40" aria-label="Date" />
          <Button variant="outline" size="sm" onClick={() => onChange({ date: today })} disabled={date === today}>
            Today
          </Button>
        </div>
      </CardHeader>

      {day && (
        <div className="flex flex-wrap items-center gap-2 border-t px-5 py-2.5">
          {['present', 'late', 'absent', 'excused'].map((k) => (
            <span key={k} className="flex items-center gap-1.5 text-[13px]">
              <StatusBadge status={k} />
              <span className="tabular-nums">{counts[k] ?? 0}</span>
            </span>
          ))}
          {!editing && counts.not_marked > 0 && <Badge tone="outline">{counts.not_marked} not marked</Badge>}
          {!editing && day.attendance_pct != null && <span className="text-[13px] text-muted-foreground">· {formatPct(day.attendance_pct)} attended</span>}
          <div className="ml-auto flex gap-2">
            {editing ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => setDraft((d) => Object.fromEntries(Object.keys(d).map((k) => [k, 'present'])))}>
                  <CheckCheck /> All present
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditing(false)} disabled={saving}>
                  Cancel
                </Button>
                <Button size="sm" onClick={save} disabled={saving}>
                  {saving ? 'Saving…' : 'Save register'}
                </Button>
              </>
            ) : (
              (role === 'admin' || role === 'teacher') && (
                <Button size="sm" onClick={startEditing} disabled={!day.rows.length}>
                  <Pencil /> {counts.not_marked === day.rows.length ? 'Mark attendance' : 'Edit register'}
                </Button>
              )
            )}
          </div>
        </div>
      )}

      {!classId ? (
        <EmptyState icon={CalendarCheck} title="Choose a class" />
      ) : (
        <QueryState query={query} skeleton={<TableSkeleton rows={8} cols={3} />} isEmpty={(d) => !d.rows.length} empty={{ title: 'No students in this class' }}>
          {(d) => (
            <Table>
              <THead>
                <TR>
                  <TH className="w-16">Roll</TH>
                  <TH>Student</TH>
                  <TH>Status</TH>
                  <TH className="max-md:hidden">Remarks</TH>
                </TR>
              </THead>
              <TBody>
                {d.rows.map((r) => (
                  <TR key={r.student_id}>
                    <TD className="text-muted-foreground tabular-nums">{r.roll_no}</TD>
                    <TD>
                      <Link to={`/students/${r.student_id}`} className="font-medium hover:text-primary">
                        {r.student_name}
                      </Link>
                    </TD>
                    <TD>
                      {editing ? (
                        <StatusPicker name={r.student_name} value={draft[r.student_id]} onChange={(v) => setDraft((x) => ({ ...x, [r.student_id]: v }))} />
                      ) : (
                        <StatusBadge status={r.status} />
                      )}
                    </TD>
                    <TD className="text-muted-foreground max-md:hidden">{r.remarks ?? ''}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </QueryState>
      )}
    </Card>
  )
}
