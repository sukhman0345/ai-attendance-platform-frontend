import { Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { FormAlert } from '@/components/common/FormAlert'
import { FormField } from '@/components/common/FormField'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { useDataVersion } from '@/context/DataVersionContext'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { useApi } from '@/hooks/useApi'
import { useForm } from '@/hooks/useForm'
import { formatINR } from '@/lib/utils'
import { feeService } from '@/services/feeService'

const GRADES = Array.from({ length: 12 }, (_, i) => i + 1)
const TYPES = ['Tuition', 'Transport']

/** The configured amounts per grade, used for every admission (form and assistant). */
export function FeeStructureTable({ grade }) {
  const { isAdmin } = useSession()
  const [editing, setEditing] = useState(null)
  const query = useApi((signal) => feeService.structure({ grade }, { signal }), [grade])
  return (
    <QueryState query={query} skeleton={<TableSkeleton rows={8} />}>
      {(rows) => (
        <>
          <p className="px-5 pb-3 text-[13px] text-muted-foreground">
            Used for new admissions and payment plans. Changing an amount does not change instalments already billed. Monthly payment is
            offered only for grades with monthly amounts.
          </p>
          <Table>
            <THead>
              <TR>
                <TH>Grade</TH>
                <TH>Fee</TH>
                <TH className="text-right">Per quarter</TH>
                <TH className="text-right">Per month</TH>
                <TH className="text-right max-sm:hidden">Per year</TH>
                {isAdmin && <TH />}
              </TR>
            </THead>
            <TBody>
              {GRADES.filter((g) => !grade || g === Number(grade)).flatMap((g) =>
                TYPES.map((type) => {
                  const s = rows.find((r) => r.grade === g && r.fee_type === type)
                  return (
                    <TR key={`${g}-${type}`}>
                      <TD className="font-medium">{type === TYPES[0] && `Grade ${g}`}</TD>
                      <TD>{type}</TD>
                      <TD className="text-right tabular-nums">{s ? formatINR(s.quarterly_amount) : <Badge tone="warning">Not set</Badge>}</TD>
                      <TD className="text-right tabular-nums">
                        {s?.monthly_amount ? formatINR(s.monthly_amount) : <span className="text-muted-foreground">Not offered</span>}
                      </TD>
                      <TD className="text-right tabular-nums max-sm:hidden">{s ? formatINR(s.quarterly_amount * 4) : '—'}</TD>
                      {isAdmin && (
                        <TD className="text-right">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit grade ${g} ${type.toLowerCase()} fee`}
                            onClick={() => setEditing({ grade: g, fee_type: type, ...s })}
                          >
                            <Pencil />
                          </Button>
                        </TD>
                      )}
                    </TR>
                  )
                }),
              )}
            </TBody>
          </Table>
          <StructureDialog item={editing} onClose={() => setEditing(null)} />
        </>
      )}
    </QueryState>
  )
}

function StructureDialog({ item, onClose }) {
  const { bump } = useDataVersion()
  const toast = useToast()
  const form = useForm({ quarterly_amount: '', monthly_amount: '' })

  useEffect(() => {
    if (item) {
      form.setValues({ quarterly_amount: item.quarterly_amount ?? '', monthly_amount: item.monthly_amount ?? '' })
      form.setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item])

  if (!item) return null
  const onSubmit = (e) => {
    e.preventDefault()
    form.submit(async (v) => {
      await feeService.setStructure({
        grade: item.grade,
        fee_type: item.fee_type,
        quarterly_amount: Number(v.quarterly_amount),
        monthly_amount: v.monthly_amount === '' ? null : Number(v.monthly_amount),
      })
      toast.success('Fee structure saved', `Grade ${item.grade} · ${item.fee_type}`)
      bump()
      onClose()
    })
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogHeader>
            <DialogTitle>
              Grade {item.grade} · {item.fee_type}
            </DialogTitle>
            <DialogDescription>Applies to admissions and plan changes from now on.</DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <FormAlert message={form.formError} />
            <FormField label="Amount per quarter (₹)" required error={form.errors.quarterly_amount}>
              {(p) => <Input type="number" min={1} {...p} {...form.field('quarterly_amount')} />}
            </FormField>
            <FormField label="Amount per month (₹)" error={form.errors.monthly_amount} hint="Leave empty if this fee cannot be paid monthly">
              {(p) => <Input type="number" min={1} {...p} {...form.field('monthly_amount')} />}
            </FormField>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting || !form.values.quarterly_amount}>
              {form.submitting ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
