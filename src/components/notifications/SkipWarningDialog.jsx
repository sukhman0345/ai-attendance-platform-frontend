import { useEffect, useState } from 'react'
import { FormAlert } from '@/components/common/FormAlert'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, Textarea } from '@/components/ui/input'
import { useToast } from '@/context/ToastContext'
import { notificationService } from '@/services/notificationService'

const DAYS = [3, 7, 14, 30, 60]

/** Leave a student off the review list for a while, with a reason (e.g. known medical leave). */
export function SkipWarningDialog({ student, onOpenChange, onSaved }) {
  const toast = useToast()
  const [reason, setReason] = useState('')
  const [days, setDays] = useState(7)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (student) {
      setReason('')
      setDays(7)
      setError(null)
    }
  }, [student])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const skip = await notificationService.skip(student.student_id, reason.trim(), Number(days))
      toast.success('Skipped for now', `${student.student_name} is off the list until ${skip.skipped_until}`)
      onSaved?.()
      onOpenChange(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={Boolean(student)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={submit} noValidate>
          <DialogHeader>
            <DialogTitle>Skip warning</DialogTitle>
            <DialogDescription>
              No email goes to {student?.parent_name}. {student?.student_name} leaves today's list and comes back after the
              chosen period if attendance is still low.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="grid gap-4">
            <FormAlert message={error} />
            <FormField label="Reason" required hint="Recorded in the audit log, e.g. medical leave or already spoken to the parent">
              {(p) => <Textarea {...p} rows={3} maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} />}
            </FormField>
            <FormField label="Skip for">
              {(p) => (
                <Select {...p} value={days} onChange={(e) => setDays(e.target.value)}>
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d} days
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy || reason.trim().length < 3}>
              {busy ? 'Saving…' : 'Skip'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
