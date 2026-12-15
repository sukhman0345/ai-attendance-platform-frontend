import { useEffect } from 'react'
import { FormAlert } from '@/components/common/FormAlert'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input, Select } from '@/components/ui/input'
import { useDataVersion } from '@/context/DataVersionContext'
import { useToast } from '@/context/ToastContext'
import { useForm } from '@/hooks/useForm'
import { formatDate, formatINR } from '@/lib/utils'
import { feeService } from '@/services/feeService'

const MODES = ['UPI', 'Net Banking', 'Card', 'Cash', 'Cheque']

/** Record a payment against one fee instalment. `fee` needs fee_id, amounts, term, fee_type, due_date. */
export function PaymentDialog({ fee, studentName, open, onOpenChange }) {
  const { bump } = useDataVersion()
  const toast = useToast()
  const outstanding = fee ? fee.amount_due - fee.amount_paid : 0
  const form = useForm({ amount: '', payment_mode: 'UPI', paid_date: '' })

  useEffect(() => {
    if (open && fee) form.setValues({ amount: String(outstanding), payment_mode: 'UPI', paid_date: '' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, fee])

  const onSubmit = (e) => {
    e.preventDefault()
    form.submit(async (v) => {
      const saved = await feeService.recordPayment(fee.fee_id, {
        amount: Number(v.amount),
        payment_mode: v.payment_mode,
        ...(v.paid_date && { paid_date: v.paid_date }),
      })
      toast.success('Payment recorded', `${formatINR(Number(v.amount))} · receipt ${saved.receipt_no}`)
      bump()
      onOpenChange(false)
    })
  }

  if (!fee) return null
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
            <DialogDescription>
              {studentName} · {fee.term} {fee.fee_type} · due {formatDate(fee.due_date)}
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <FormAlert message={form.formError} />
            <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted px-3 py-2.5 text-[13px]">
              <div>
                <p className="text-xs text-muted-foreground">Due</p>
                <p className="font-medium tabular-nums">{formatINR(fee.amount_due)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Paid</p>
                <p className="font-medium tabular-nums">{formatINR(fee.amount_paid)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Outstanding</p>
                <p className="font-medium text-danger tabular-nums">{formatINR(outstanding)}</p>
              </div>
            </div>
            <FormField label="Amount (₹)" required error={form.errors.amount}>
              {(p) => <Input type="number" min={1} max={outstanding} {...p} {...form.field('amount')} />}
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Payment mode" required error={form.errors.payment_mode}>
                {(p) => (
                  <Select {...p} {...form.field('payment_mode')}>
                    {MODES.map((m) => (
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
            <Button type="submit" disabled={form.submitting}>
              {form.submitting ? 'Saving…' : 'Record payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
