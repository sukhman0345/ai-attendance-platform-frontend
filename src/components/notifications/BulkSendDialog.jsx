import { CircleCheck, CircleX, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { FormAlert } from '@/components/common/FormAlert'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/input'
import { useDataVersion } from '@/context/DataVersionContext'
import { useToast } from '@/context/ToastContext'
import { classLabel, formatPct } from '@/lib/utils'
import { notificationService } from '@/services/notificationService'

/**
 * The approval step for the review list: shows every recipient, then sends.
 * Each email is still built from the records and checked by the backend one by one.
 */
export function BulkSendDialog({ students: selected, open, onOpenChange, onDone }) {
  const { bump } = useDataVersion()
  const toast = useToast()
  const [note, setNote] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  // A copy taken on opening: the page clears its selection once the emails are sent.
  const [students, setStudents] = useState([])

  useEffect(() => {
    if (open) {
      setStudents(selected)
      setNote('')
      setResult(null)
      setError(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const send = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await notificationService.sendApproved(
        students.map((s) => s.student_id),
        note.trim(),
      )
      setResult(res)
      bump()
      onDone?.()
      if (res.not_sent === 0) toast.success(`${res.sent} email${res.sent === 1 ? '' : 's'} sent`, 'Recorded in each student’s email history')
      else toast.error(`${res.sent} sent, ${res.not_sent} not sent`, 'See the details in the dialog')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const byId = Object.fromEntries(students.map((s) => [s.student_id, s]))
  const n = students.length

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{result ? 'Emails sent' : `Send ${n} attendance warning${n === 1 ? '' : 's'}`}</DialogTitle>
          <DialogDescription>
            {result
              ? `${result.sent} sent${result.not_sent ? `, ${result.not_sent} not sent` : ''}.`
              : 'Each email is written from the student’s own attendance records and signed with your name. Use Preview on a row to read one first.'}
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="grid gap-4">
          <FormAlert message={error} />
          <ul className="max-h-64 divide-y overflow-y-auto rounded-md border text-[13px]">
            {(result ? result.results : students).map((row) => {
              const s = byId[row.student_id]
              return (
                <li key={row.student_id} className="flex items-start gap-2 px-3 py-2">
                  {result &&
                    (row.status === 'sent' ? (
                      <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
                    ) : (
                      <CircleX className="mt-0.5 size-4 shrink-0 text-danger" />
                    ))}
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">{s?.student_name ?? row.student_id}</span>
                    <span className="text-muted-foreground">
                      {' '}
                      · {classLabel(s?.class_id)} · {formatPct(s?.attendance_pct)}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {result ? row.message : `To ${s.parent_name} <${s.parent_email}>`}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
          {!result && (
            <FormField label="Note for every email (optional)" hint="A sentence or two, e.g. inviting parents to a meeting. No links.">
              {(p) => <Textarea {...p} rows={2} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} />}
            </FormField>
          )}
        </DialogBody>
        <DialogFooter>
          {result ? (
            <Button onClick={() => onOpenChange(false)}>Done</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
                Cancel
              </Button>
              <Button onClick={send} disabled={busy || n === 0}>
                <Send /> {busy ? 'Sending…' : `Send ${n} email${n === 1 ? '' : 's'}`}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
