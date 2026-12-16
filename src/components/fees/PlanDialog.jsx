import { useEffect, useState } from 'react'
import { FormAlert } from '@/components/common/FormAlert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/misc'
import { useDataVersion } from '@/context/DataVersionContext'
import { useToast } from '@/context/ToastContext'
import { useApi } from '@/hooks/useApi'
import { feeService } from '@/services/feeService'
import { FeePlanPicker, PLAN_NAMES } from './FeePlanPicker'

/** Change how a student pays the upcoming unpaid instalments. */
export function PlanDialog({ student, studentName, current, open, onOpenChange }) {
  const { bump } = useDataVersion()
  const toast = useToast()
  const [plan, setPlan] = useState(current)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const quote = useApi(
    (signal) => feeService.quote({ class_id: student.class_id, uses_transport: student.uses_transport }, { signal }),
    [student.class_id, student.uses_transport],
    { enabled: open },
  )

  useEffect(() => {
    if (open) {
      setPlan(current)
      setError(null)
    }
  }, [open, current])

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      await feeService.setPlan(student.student_id, plan)
      toast.success('Payment plan changed', `${studentName} · ${PLAN_NAMES[plan]}`)
      bump()
      onOpenChange(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Payment plan</DialogTitle>
          <DialogDescription>Only upcoming unpaid instalments change. Payments and past dues stay as they are.</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <FormAlert message={error ?? quote.error?.message} />
          {quote.data ? <FeePlanPicker plans={quote.data.plans} value={plan} onChange={setPlan} /> : <Skeleton className="h-20" />}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving || !plan || plan === current}>
            {saving ? 'Saving…' : 'Change plan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
