import { Eye, MailCheck, RotateCcw, Send, SkipForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ParentEmailDialog } from '@/components/notifications/ParentEmailDialog'
import { BulkSendDialog } from '@/components/notifications/BulkSendDialog'
import { SkipWarningDialog } from '@/components/notifications/SkipWarningDialog'
import { PageHeader } from '@/components/common/PageHeader'
import { ClassSelect } from '@/components/common/Selects'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { AttendancePct } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip } from '@/components/ui/tooltip'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { useApi } from '@/hooks/useApi'
import { useQueryParams } from '@/hooks/useQueryParams'
import { classLabel, formatDate, formatLongDate } from '@/lib/utils'
import { notificationService } from '@/services/notificationService'

const TABS = [
  { value: 'ready', label: 'Ready to send', empty: 'No warnings waiting. Every student below the threshold has been handled.' },
  { value: 'cooldown', label: 'Recently warned', empty: 'No parent has been warned in the last 3 days.' },
  { value: 'skipped', label: 'Skipped', empty: 'No students are skipped.' },
  { value: 'no_email', label: 'No parent email', empty: 'Every parent on the list has an email address.' },
]

/**
 * Daily review of parent attendance warnings. The list is rebuilt from the attendance
 * records each time it loads. Nothing is emailed until the user approves.
 */
export default function ParentWarningsPage() {
  const { isAdmin } = useSession()
  const toast = useToast()
  const [q, setQ] = useQueryParams({ status: 'ready', class_id: '' })
  const query = useApi((signal) => notificationService.review({ class_id: q.class_id }, { signal }), [q.class_id])
  const [selected, setSelected] = useState(() => new Set())
  const [sending, setSending] = useState(false)
  const [previewing, setPreviewing] = useState(null)
  const [skipping, setSkipping] = useState(null)

  const data = query.data
  const rows = useMemo(() => (data?.items ?? []).filter((i) => i.status === q.status), [data, q.status])
  const ready = useMemo(() => (data?.items ?? []).filter((i) => i.status === 'ready'), [data])
  const chosen = ready.filter((i) => selected.has(i.student_id))
  const allChosen = ready.length > 0 && chosen.length === ready.length
  const tab = TABS.find((t) => t.value === q.status) ?? TABS[0]

  const toggle = (id) =>
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const refresh = () => {
    setSelected(new Set())
    query.reload()
  }
  const restore = async (row) => {
    try {
      await notificationService.unskip(row.student_id)
      toast.success('Back on the list', row.student_name)
      query.reload()
    } catch (err) {
      toast.error('Could not restore', err.message)
    }
  }

  const description = data
    ? `Students below ${data.threshold}% attendance${data.as_of ? `, as of ${formatLongDate(data.as_of)}` : ''}. Nothing is sent until you approve it.`
    : 'Students below the attendance threshold'

  return (
    <>
      <PageHeader
        title="Parent warnings"
        description={description}
        actions={
          <Button onClick={() => setSending(true)} disabled={!chosen.length}>
            <Send /> {chosen.length ? `Review & send ${chosen.length}` : 'Select students to send'}
          </Button>
        }
      />

      {data && data.counts.new_today > 0 && (
        <p className="mb-4 rounded-md border border-warning/30 bg-warning-soft px-3 py-2 text-[13px] text-warning">
          {data.counts.new_today} student{data.counts.new_today === 1 ? '' : 's'} dropped below {data.threshold}% on the latest
          school day. They are marked <span className="font-semibold">New</span> and listed first.
        </p>
      )}

      <Card>
        <div className="flex flex-col gap-2 border-b px-3 pt-2 sm:flex-row sm:items-end sm:justify-between">
          <Tabs value={tab.value} onValueChange={(v) => setQ({ status: v })}>
            <TabsList className="border-0 overflow-y-hidden">
              {TABS.map((t) => (
                <TabsTrigger key={t.value} value={t.value}>
                  {t.label}
                  {data && (
                    <Badge tone={t.value === 'ready' && data.counts.ready ? 'primary' : 'neutral'}>{data.counts[t.value]}</Badge>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          {isAdmin && (
            <ClassSelect
              value={q.class_id}
              onChange={(v) => {
                setSelected(new Set())
                setQ({ class_id: v ?? '' })
              }}
              className="mb-2 sm:w-44"
              aria-label="Class"
            />
          )}
        </div>
        <QueryState
          query={query}
          skeleton={<TableSkeleton rows={8} cols={5} />}
          isEmpty={() => rows.length === 0}
          empty={{ icon: MailCheck, title: 'Nothing here', description: tab.empty }}
        >
          {() => (
            <Table>
              <THead>
                <TR>
                  {q.status === 'ready' && (
                    <TH className="w-10">
                      <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        aria-label="Select all ready"
                        checked={allChosen}
                        onChange={() => setSelected(allChosen ? new Set() : new Set(ready.map((i) => i.student_id)))}
                      />
                    </TH>
                  )}
                  <TH>Student</TH>
                  <TH className="text-right">Attendance</TH>
                  <TH className="text-right max-md:hidden">Absent (last 20 days)</TH>
                  <TH className="max-lg:hidden">Parent</TH>
                  <TH>{q.status === 'ready' ? '' : 'Status'}</TH>
                </TR>
              </THead>
              <TBody>
                {rows.map((r) => (
                  <TR key={r.student_id} className={selected.has(r.student_id) ? 'bg-primary-soft/40' : undefined}>
                    {q.status === 'ready' && (
                      <TD>
                        <input
                          type="checkbox"
                          className="size-4 accent-primary"
                          aria-label={`Select ${r.student_name}`}
                          checked={selected.has(r.student_id)}
                          onChange={() => toggle(r.student_id)}
                        />
                      </TD>
                    )}
                    <TD>
                      <Link to={`/students/${r.student_id}`} className="font-medium hover:text-primary">
                        {r.student_name}
                      </Link>
                      {r.newly_below && (
                        <Badge tone="warning" className="ml-2">
                          New
                        </Badge>
                      )}
                      <span className="block text-xs text-muted-foreground">
                        {r.student_id} · Class {classLabel(r.class_id)} · Roll {r.roll_no}
                      </span>
                    </TD>
                    <TD className="text-right">
                      <AttendancePct value={r.attendance_pct} />
                      <span className="block text-xs text-muted-foreground tabular-nums">
                        {r.days_attended} of {r.total_days} days
                      </span>
                    </TD>
                    <TD className="text-right tabular-nums max-md:hidden">{r.recent_absences}</TD>
                    <TD className="max-lg:hidden">
                      <span className="block truncate">{r.parent_name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{r.parent_email ?? 'No email on file'}</span>
                    </TD>
                    <TD>
                      <RowStatus row={r} onPreview={setPreviewing} onSkip={setSkipping} onRestore={restore} />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </QueryState>
      </Card>

      <BulkSendDialog students={chosen} open={sending} onOpenChange={setSending} onDone={refresh} />
      <ParentEmailDialog
        studentId={previewing?.student_id}
        studentName={previewing?.student_name}
        open={Boolean(previewing)}
        onOpenChange={(o) => {
          if (!o) {
            setPreviewing(null)
            refresh()
          }
        }}
      />
      <SkipWarningDialog student={skipping} onOpenChange={(o) => !o && setSkipping(null)} onSaved={refresh} />
    </>
  )
}

function RowStatus({ row, onPreview, onSkip, onRestore }) {
  if (row.status === 'ready') {
    return (
      <div className="flex justify-end gap-0.5">
        <Tooltip content="Preview and send this email">
          <Button variant="ghost" size="sm" onClick={() => onPreview(row)} aria-label={`Preview email for ${row.student_name}`}>
            <Eye /> <span className="max-sm:hidden">Preview</span>
          </Button>
        </Tooltip>
        <Tooltip content="No email for now (with a reason)">
          <Button variant="ghost" size="icon-sm" aria-label={`Skip ${row.student_name}`} onClick={() => onSkip(row)}>
            <SkipForward />
          </Button>
        </Tooltip>
      </div>
    )
  }
  if (row.status === 'cooldown') {
    return (
      <span className="text-[13px] text-muted-foreground">
        Warned {formatDate(row.last_warning_at)}
        <span className="block text-xs">Can send again {formatDate(row.next_allowed_at)}</span>
      </span>
    )
  }
  if (row.status === 'skipped') {
    return (
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 text-[13px] text-muted-foreground">
          Until {formatDate(row.skipped_until)}
          <span className="block truncate text-xs" title={row.skip_reason}>
            {row.skip_reason}
          </span>
        </span>
        <Tooltip content="Put back on the list">
          <Button variant="ghost" size="icon-sm" aria-label={`Restore ${row.student_name}`} onClick={() => onRestore(row)}>
            <RotateCcw />
          </Button>
        </Tooltip>
      </div>
    )
  }
  return (
    <Link to={`/students/${row.student_id}`} className="text-[13px] text-primary hover:underline">
      Add parent email
    </Link>
  )
}
