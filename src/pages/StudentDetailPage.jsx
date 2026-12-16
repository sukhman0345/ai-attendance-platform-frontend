import { CalendarCheck, Mail, MailWarning, MapPin, Pencil, Phone, UserX, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AttendanceTrendChart } from '@/components/charts/Charts'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { InfoList } from '@/components/common/InfoList'
import { PageHeader } from '@/components/common/PageHeader'
import { clickableCard } from '@/components/common/StatCard'
import { EmptyState, ErrorState, QueryState, TableSkeleton } from '@/components/common/States'
import { AttendancePct, FeeStatusBadge, GradeBadge, StatusBadge } from '@/components/common/StatusBadge'
import { PLAN_NAMES } from '@/components/fees/FeePlanPicker'
import { PaymentDialog } from '@/components/fees/PaymentDialog'
import { PlanDialog } from '@/components/fees/PlanDialog'
import { ParentEmailDialog } from '@/components/notifications/ParentEmailDialog'
import { StudentFormDialog } from '@/components/students/StudentFormDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, Progress, Skeleton } from '@/components/ui/misc'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDataVersion } from '@/context/DataVersionContext'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { useApi } from '@/hooks/useApi'
import { useQueryParams } from '@/hooks/useQueryParams'
import { classLabel, cn, formatDate, formatDateTime, formatINR, formatPct, fullName, toISODate } from '@/lib/utils'
import { notificationService } from '@/services/notificationService'
import { studentService } from '@/services/studentService'

export default function StudentDetailPage() {
  const { id } = useParams()
  const { isAdmin } = useSession()
  const { bump } = useDataVersion()
  const toast = useToast()
  const [q, setQ] = useQueryParams({ tab: 'overview' })
  const openTab = (tab) => setQ({ tab })
  const [editing, setEditing] = useState(false)
  const [deactivating, setDeactivating] = useState(false)
  const [emailing, setEmailing] = useState(false)
  const query = useApi((signal) => studentService.get(id, { signal }), [id])
  const p = query.data

  if (query.error && !p) {
    return (
      <Card>
        <ErrorState error={query.error} onRetry={query.reload} />
      </Card>
    )
  }
  if (!p) return <ProfileSkeleton />

  const s = p.student
  const name = fullName(s)
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Students', to: '/students' }, { label: name }]}
        title={
          <span className="flex items-center gap-3">
            <Avatar name={name} className="size-10 text-sm" />
            <span className="min-w-0">
              <span className="block truncate">{name}</span>
              <span className="block text-[13px] font-normal text-muted-foreground">
                {s.student_id} · {p.class_name} · Roll {s.roll_no}
              </span>
            </span>
            <StatusBadge status={s.status} />
          </span>
        }
        actions={
          <>
            {s.status === 'active' && p.attendance.total_days > 0 && p.attendance.attendance_pct < 75 && (
              <Button variant="outline" onClick={() => setEmailing(true)}>
                <MailWarning /> Email parent
              </Button>
            )}
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil /> Edit
            </Button>
            {isAdmin && s.status === 'active' && (
              <Button variant="outline" onClick={() => setDeactivating(true)}>
                <UserX /> Deactivate
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <MiniStat onClick={() => openTab('attendance')} label="Attendance" value={<AttendancePct value={p.attendance.attendance_pct} />} hint={`${p.attendance.present + p.attendance.late} of ${p.attendance.total_days} days`} />
        <MiniStat onClick={() => openTab('attendance')} label="Days absent" value={p.attendance.absent + p.attendance.excused} hint={`${p.attendance.excused} excused`} />
        <MiniStat
          onClick={() => openTab('fees')}
          label="Fees outstanding"
          value={<span className={p.fees.overdue_amount ? 'text-danger' : ''}>{formatINR(p.fees.outstanding)}</span>}
          hint={p.fees.overdue_amount ? `${formatINR(p.fees.overdue_amount)} overdue` : 'Nothing overdue'}
        />
        <MiniStat onClick={() => openTab('results')} label="Latest exam" value={formatPct(p.latest_exam_percentage)} hint={p.latest_exam ?? 'No results yet'} />
      </div>

      <Tabs value={q.tab} onValueChange={openTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="fees">Fees</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Overview profile={p} />
        </TabsContent>
        <TabsContent value="attendance">
          <AttendanceTab studentId={s.student_id} />
        </TabsContent>
        <TabsContent value="fees">
          <FeesTab student={s} name={name} />
        </TabsContent>
        <TabsContent value="results">
          <ResultsTab studentId={s.student_id} />
        </TabsContent>
      </Tabs>

      <StudentFormDialog open={editing} onOpenChange={setEditing} student={s} />
      <ParentEmailDialog studentId={s.student_id} studentName={name} open={emailing} onOpenChange={setEmailing} />
      <ConfirmDialog
        open={deactivating}
        onOpenChange={setDeactivating}
        title={`Deactivate ${name}?`}
        description="The student is marked inactive (for example after a transfer). Attendance, fee and exam history is kept, and the student can be reactivated later."
        confirmLabel="Deactivate"
        destructive
        onConfirm={async () => {
          try {
            await studentService.deactivate(s.student_id)
            toast.success('Student deactivated', name)
            bump()
          } catch (err) {
            toast.error('Could not deactivate', err.message)
          }
        }}
      />
    </>
  )
}

/** A key figure; pressing it opens the tab with the records behind it. */
function MiniStat({ label, value, hint, onClick }) {
  return (
    <button type="button" onClick={onClick} className={cn('min-w-0 rounded-xl border bg-surface px-4 py-3 text-left', clickableCard)}>
      <span className="block text-xs text-muted-foreground">{label}</span>
      <span className="mt-1 block text-lg font-semibold tracking-tight tabular-nums">{value}</span>
      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{hint}</span>
    </button>
  )
}

function Overview({ profile: p }) {
  const s = p.student
  const parent = p.parent
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Student details</CardTitle>
        </CardHeader>
        <CardContent>
          <InfoList
            columns={3}
            items={[
              { label: 'Admission no.', value: s.admission_no },
              { label: 'Admitted on', value: formatDate(s.admission_date) },
              { label: 'Date of birth', value: formatDate(s.date_of_birth) },
              { label: 'Gender', value: s.gender },
              { label: 'Class', value: p.class_name },
              { label: 'Class teacher', value: p.class_teacher_name },
              { label: 'Email', value: s.email },
              { label: 'Phone', value: s.phone },
              { label: 'School transport', value: s.uses_transport ? 'Yes' : 'No' },
              { label: 'Address', value: s.address },
            ]}
          />
          {p.siblings.length > 0 && (
            <div className="mt-5 border-t pt-4">
              <p className="text-xs text-muted-foreground">Siblings at school</p>
              <ul className="mt-1.5 flex flex-wrap gap-2">
                {p.siblings.map((sib) => {
                  const sid = /\((S\d+),/.exec(sib)?.[1]
                  return (
                    <li key={sib}>
                      <Link to={`/students/${sid}`} className="rounded-md border px-2 py-1 text-[13px] hover:bg-muted">
                        {sib.replace(/\s*\(.*/, '')} <span className="text-muted-foreground">· {classLabel(/(C\d+[A-Z])\)/.exec(sib)?.[1], true)}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Parent / guardian</CardTitle>
            <CardDescription>{parent.relation} · {parent.parent_id}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="font-medium">{fullName(parent)}</p>
          <ContactRow icon={Phone} href={`tel:${parent.phone}`}>
            {parent.phone}
            {parent.alternate_phone && <span className="text-muted-foreground"> · {parent.alternate_phone}</span>}
          </ContactRow>
          {parent.email && <ContactRow icon={Mail} href={`mailto:${parent.email}`}>{parent.email}</ContactRow>}
          <ContactRow icon={MapPin}>{parent.address}</ContactRow>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {parent.occupation && <Badge>{parent.occupation}</Badge>}
            <Badge>Prefers {parent.preferred_language}</Badge>
          </div>
        </CardContent>
      </Card>
      <ParentEmails studentId={s.student_id} />
    </div>
  )
}

/** Emails already sent to this student's parent (shown only when there are any). */
function ParentEmails({ studentId }) {
  const query = useApi((signal) => notificationService.list({ student_id: studentId }, { signal }), [studentId])
  if (!query.data?.length) return null
  return (
    <Card className="lg:col-span-3">
      <CardHeader>
        <div>
          <CardTitle>Emails to parent</CardTitle>
          <CardDescription>Sent through the school's email service, newest first</CardDescription>
        </div>
      </CardHeader>
      <Table>
        <THead>
          <TR>
            <TH>Sent</TH>
            <TH>Subject</TH>
            <TH className="max-md:hidden">To</TH>
            <TH className="max-sm:hidden">By</TH>
            <TH>Status</TH>
          </TR>
        </THead>
        <TBody>
          {query.data.map((n) => (
            <TR key={n.notification_id}>
              <TD className="whitespace-nowrap tabular-nums">{formatDateTime(n.created_at)}</TD>
              <TD>
                {n.subject}
                <Badge className="ml-1.5 capitalize">
                  {n.kind === 'custom' ? n.category ?? 'general' : 'Attendance warning'}
                </Badge>
              </TD>
              <TD className="break-all max-md:hidden">{n.recipient}</TD>
              <TD className="max-sm:hidden">
                {n.sent_by}
                {n.source !== 'api' && <Badge className="ml-1.5">via {n.source === 'mcp' ? 'MCP' : 'Assistant'}</Badge>}
              </TD>
              <TD>
                <Badge tone={n.status === 'sent' ? 'success' : 'danger'} title={n.error ?? undefined}>
                  {n.status === 'sent' ? 'Sent' : 'Failed'}
                </Badge>
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </Card>
  )
}

function ContactRow({ icon: Icon, href, children }) {
  const content = (
    <>
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 break-words">{children}</span>
    </>
  )
  return href ? (
    <a href={href} className="flex gap-2.5 hover:text-primary">
      {content}
    </a>
  ) : (
    <p className="flex gap-2.5">{content}</p>
  )
}

function AttendanceTab({ studentId }) {
  const query = useApi((signal) => studentService.attendance(studentId, { include_records: true }, { signal }), [studentId])
  return (
    <QueryState query={query} skeleton={<Card><TableSkeleton /></Card>} isEmpty={(d) => !d.records.length} empty={{ icon: CalendarCheck, title: 'No attendance marked yet' }}>
      {(d) => {
        // Rolling 10-day attendance so the trend is readable.
        const rolling = d.records.map((r, i, all) => {
          const win = all.slice(Math.max(0, i - 9), i + 1)
          const ok = win.filter((x) => x.status === 'present' || x.status === 'late').length
          return { date: r.date, attendance_pct: Math.round((ok / win.length) * 1000) / 10 }
        })
        const absences = d.records.filter((r) => r.status !== 'present').reverse()
        return (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Attendance trend</CardTitle>
                  <CardDescription>Rolling 10-school-day attendance · overall {formatPct(d.summary.attendance_pct)}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <AttendanceTrendChart data={rolling} height={220} />
                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                  {['present', 'late', 'absent', 'excused'].map((k) => (
                    <div key={k} className="rounded-lg bg-muted/60 py-2">
                      <p className="text-lg font-semibold tabular-nums">{d.summary[k]}</p>
                      <p className="text-xs text-muted-foreground capitalize">{k}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Absences & late arrivals</CardTitle>
                  <CardDescription>{absences.length} days, newest first</CardDescription>
                </div>
              </CardHeader>
              {absences.length === 0 ? (
                <EmptyState title="Perfect attendance" description="Present on every school day so far." />
              ) : (
                <ul className="max-h-[360px] divide-y overflow-y-auto border-t scrollbar-thin">
                  {absences.map((r) => (
                    <li key={r.attendance_id} className="flex items-center justify-between gap-2 px-5 py-2">
                      <span>
                        <span className="block tabular-nums">{formatDate(r.date)}</span>
                        {r.remarks && <span className="block text-xs text-muted-foreground">{r.remarks}</span>}
                      </span>
                      <StatusBadge status={r.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        )
      }}
    </QueryState>
  )
}

function FeesTab({ student, name }) {
  const studentId = student.student_id
  const { isAdmin } = useSession()
  const [paying, setPaying] = useState(null)
  const [planning, setPlanning] = useState(false)
  const query = useApi((signal) => studentService.fees(studentId, { signal }), [studentId])
  const today = toISODate(new Date())
  return (
    <QueryState query={query} skeleton={<Card><TableSkeleton /></Card>} isEmpty={(d) => !d.fees.length} empty={{ icon: Wallet, title: 'No fee records' }}>
      {(d) => {
        const plan = d.fees.find((f) => f.status === 'pending' && f.due_date >= today)?.plan
        return (
          <>
            <Card>
              <CardHeader className="flex-col sm:flex-row">
                <div className="w-full min-w-0 flex-1">
                  <CardTitle className="flex items-center gap-2">
                    Fee instalments {plan && <Badge tone="primary">{PLAN_NAMES[plan]}</Badge>}
                  </CardTitle>
                  <CardDescription>
                    {formatINR(d.overview.total_paid)} paid of {formatINR(d.overview.total_due)}
                    {d.overview.overdue_amount > 0 && <span className="text-danger"> · {formatINR(d.overview.overdue_amount)} overdue</span>}
                  </CardDescription>
                  <Progress value={(d.overview.total_paid / d.overview.total_due) * 100} className="mt-3 max-w-sm" />
                </div>
                {isAdmin && (
                  <div className="flex flex-wrap gap-2">
                    {plan && (
                      <Button size="sm" variant="outline" onClick={() => setPlanning(true)}>
                        Change plan
                      </Button>
                    )}
                    {d.overview.outstanding > 0 && (
                      <Button size="sm" onClick={() => setPaying(d)}>
                        Record payment
                      </Button>
                    )}
                  </div>
                )}
              </CardHeader>
              <Table>
                <THead>
                  <TR>
                    <TH>Term</TH>
                    <TH>Type</TH>
                    <TH>Due date</TH>
                    <TH className="text-right">Amount</TH>
                    <TH className="text-right">Paid</TH>
                    <TH>Status</TH>
                    <TH className="max-md:hidden">Receipt</TH>
                    {isAdmin && <TH />}
                  </TR>
                </THead>
                <TBody>
                  {d.fees.map((f) => (
                    <TR key={f.fee_id}>
                      <TD className="font-medium">{f.term}</TD>
                      <TD>{f.fee_type}</TD>
                      <TD className="tabular-nums">{formatDate(f.due_date)}</TD>
                      <TD className="text-right tabular-nums">{formatINR(f.amount_due)}</TD>
                      <TD className="text-right tabular-nums">{formatINR(f.amount_paid)}</TD>
                      <TD>
                        <FeeStatusBadge fee={f} today={today} />
                      </TD>
                      <TD className="text-muted-foreground max-md:hidden">
                        {f.receipt_no ? `${f.receipt_no} · ${f.payment_mode}` : '—'}
                      </TD>
                      {isAdmin && (
                        <TD className="text-right">
                          {f.status !== 'paid' && (
                            <Button size="sm" variant="outline" onClick={() => setPaying(f)}>
                              Pay this
                            </Button>
                          )}
                        </TD>
                      )}
                    </TR>
                  ))}
                </TBody>
              </Table>
              <PaymentDialog target={paying} studentName={name} open={Boolean(paying)} onOpenChange={(o) => !o && setPaying(null)} />
              <PlanDialog student={student} studentName={name} current={plan} open={planning} onOpenChange={setPlanning} />
            </Card>
            <PaymentsCard payments={d.payments} fees={d.fees} />
          </>
        )
      }}
    </QueryState>
  )
}

function PaymentsCard({ payments, fees }) {
  if (!payments.length) return null
  const termOf = Object.fromEntries(fees.map((f) => [f.fee_id, `${f.term} · ${f.fee_type}`]))
  return (
    <Card className="mt-4">
      <CardHeader>
        <div>
          <CardTitle>Payments received</CardTitle>
          <CardDescription>Newest first</CardDescription>
        </div>
      </CardHeader>
      <Table>
        <THead>
          <TR>
            <TH>Date</TH>
            <TH>For</TH>
            <TH className="text-right">Amount</TH>
            <TH>Method</TH>
            <TH className="max-md:hidden">Receipt</TH>
          </TR>
        </THead>
        <TBody>
          {payments.map((p) => (
            <TR key={p.payment_id}>
              <TD className="tabular-nums">{formatDate(p.paid_date)}</TD>
              <TD>{termOf[p.fee_id]}</TD>
              <TD className="text-right tabular-nums">{formatINR(p.amount)}</TD>
              <TD>{p.payment_mode}</TD>
              <TD className="text-muted-foreground max-md:hidden">{p.receipt_no}</TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </Card>
  )
}

function ResultsTab({ studentId }) {
  const query = useApi((signal) => studentService.results(studentId, null, { signal }), [studentId])
  return (
    <QueryState query={query} skeleton={<Card><TableSkeleton /></Card>} isEmpty={(d) => !d.exams.length} empty={{ title: 'No exam results yet' }}>
      {(d) => (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {d.exams.map((e) => (
            <Card key={e.exam_id}>
              <CardHeader>
                <div>
                  <CardTitle>{e.exam_name}</CardTitle>
                  <CardDescription>
                    {e.total_obtained} / {e.total_max} marks
                  </CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold tabular-nums">{formatPct(e.percentage)}</p>
                  <GradeBadge grade={e.grade} />
                </div>
              </CardHeader>
              <ul className="divide-y border-t">
                {e.subjects.map((sub) => (
                  <li key={sub.subject_id} className="flex items-center justify-between gap-2 px-5 py-2">
                    <span className="truncate">{sub.subject_name}</span>
                    <span className="flex items-center gap-2 tabular-nums">
                      <span className="text-muted-foreground">
                        {sub.marks_obtained ?? '—'}/{sub.max_marks}
                      </span>
                      <GradeBadge grade={sub.grade} />
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </QueryState>
  )
}

function ProfileSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-12 w-72" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
      <Skeleton className="h-72" />
    </div>
  )
}
