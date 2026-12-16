import { useEffect } from 'react'
import { FormAlert } from '@/components/common/FormAlert'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input, Select } from '@/components/ui/input'
import { useDataVersion } from '@/context/DataVersionContext'
import { useToast } from '@/context/ToastContext'
import { useApi } from '@/hooks/useApi'
import { useForm } from '@/hooks/useForm'
import { formatDate, formatINR } from '@/lib/utils'
import { feeService } from '@/services/feeService'

const EMPTY = { amount: '', payment_mode: '', paid_date: '' }

/**
 * Record money received. `target` is one instalment (a fee), or a student's whole balance:
 * { student_id, overview }, where the amount settles the oldest dues first.
 */
export function PaymentDialog({ target, studentName, open, onOpenChange }) {
  const { bump } = useDataVersion()
  const toast = useToast()
  const methods = useApi((signal) => feeService.paymentMethods({ signal }), [], { enabled: open })
  const form = useForm(EMPTY)
  const fee = target?.fee_id ? target : null
  const due = fee ? fee.amount_due : target?.overview?.total_due
  const paid = fee ? fee.amount_paid : target?.overview?.total_paid
  const outstanding = due - paid

  useEffect(() => {
    if (open) {
      form.setValues({ ...EMPTY, amount: fee ? String(outstanding) : '' })
      form.setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target])

  const onSubmit = (e) => {
    e.preventDefault()
    if (form.submitting) return
    form.submit(async (v) => {
      const payload = {
        amount: Number(v.amount),
        payment_mode: v.payment_mode,
        ...(v.paid_date && { paid_date: v.paid_date }),
      }
      const saved = fee ? await feeService.recordPayment(fee.fee_id, payload) : await feeService.recordStudentPayment(target.student_id, payload)
      toast.success('Payment recorded', `${formatINR(payload.amount)} · receipt ${saved.receipt_no}`)
      bump()
      onOpenChange(false)
    })
  }

  if (!target) return null
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
            <DialogDescription>
              {studentName}
              {fee ? ` · ${fee.term} ${fee.fee_type} · due ${formatDate(fee.due_date)}` : ' · oldest dues are settled first'}
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <FormAlert message={form.formError ?? methods.error?.message} />
            <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted px-3 py-2.5 text-[13px]">
              <div>
                <p className="text-xs text-muted-foreground">Due</p>
                <p className="font-medium tabular-nums">{formatINR(due)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Paid</p>
                <p className="font-medium tabular-nums">{formatINR(paid)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Outstanding</p>
                <p className="font-medium text-danger tabular-nums">{formatINR(outstanding)}</p>
              </div>
            </div>
            <FormField label="Amount received (₹)" required error={form.errors.amount} hint="Part payments are fine">
              {(p) => <Input type="number" min={1} max={outstanding} {...p} {...form.field('amount')} />}
            </FormField>
            {!fee && (
              <Button type="button" variant="outline" size="sm" onClick={() => form.setValue('amount', String(outstanding))}>
                Full balance · {formatINR(outstanding)}
              </Button>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Payment method" required error={form.errors.payment_mode}>
                {(p) => (
                  <Select {...p} {...form.field('payment_mode')}>
                    <option value="">Select</option>
                    {methods.data?.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </Select>
                )}
              </FormField>
              <FormField label="Payment date" hint="Defaults to today" error={form.errors.paid_date}>
                {(p) => <Input type="date" {...p} {...form.field('paid_date')} />}
              </FormField>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting || !form.values.amount || !form.values.payment_mode}>
              {form.submitting ? 'Saving…' : 'Record payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
