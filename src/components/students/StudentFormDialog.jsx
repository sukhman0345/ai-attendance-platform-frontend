import { useEffect, useState } from 'react'
import { FormAlert } from '@/components/common/FormAlert'
import { BoundField, FormField, FormSection } from '@/components/common/FormField'
import { ClassSelect } from '@/components/common/Selects'
import { FeePlanPicker } from '@/components/fees/FeePlanPicker'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input, Select } from '@/components/ui/input'
import { useDataVersion } from '@/context/DataVersionContext'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { useApi } from '@/hooks/useApi'
import { cleanPayload, useForm } from '@/hooks/useForm'
import { formatINR, fullName } from '@/lib/utils'
import { feeService } from '@/services/feeService'
import { studentService } from '@/services/studentService'

const EMPTY_PARENT = { p_first_name: '', p_last_name: '', p_gender: 'Male', p_relation: 'Father', p_phone: '', p_email: '', p_address: '', p_city: 'Pune' }
const CONTACT_FIELDS = new Set(['email', 'phone', 'address'])

function initialValues(student) {
  if (student) {
    const { first_name, last_name, gender, date_of_birth, class_id, email, phone, address, uses_transport, status } = student
    return { first_name, last_name, gender, date_of_birth, class_id, email: email ?? '', phone: phone ?? '', address, uses_transport, status }
  }
  return {
    first_name: '', last_name: '', gender: 'Female', date_of_birth: '', class_id: '', email: '', phone: '',
    address: '', uses_transport: false, fee_plan: 'quarterly', parent_mode: 'new', parent_id: '', ...EMPTY_PARENT,
  }
}

/** Add a student (with a new or existing parent) or edit one. */
export function StudentFormDialog({ open, onOpenChange, student, onSaved }) {
  const editing = Boolean(student)
  const { isAdmin } = useSession()
  const { bump } = useDataVersion()
  const toast = useToast()
  const form = useForm(initialValues(student))
  const [touchedParent, setTouchedParent] = useState(false)
  const { values, field, errors } = form
  const quote = useApi(
    (signal) => feeService.quote({ class_id: values.class_id, uses_transport: values.uses_transport }, { signal }),
    [values.class_id, values.uses_transport],
    { enabled: open && !editing && Boolean(values.class_id), keepPrevious: false },
  )
  const planReady = editing || Boolean(quote.data?.plans.find((p) => p.plan === values.fee_plan)?.available)

  useEffect(() => {
    if (open) {
      form.setValues(initialValues(student))
      form.setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, student])

  // Pre-fill the parent's surname from the student's.
  useEffect(() => {
    if (!editing && !touchedParent) form.setValue('p_last_name', values.last_name)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.last_name])

  const locked = (name) => editing && !isAdmin && !CONTACT_FIELDS.has(name)

  const onSubmit = (e) => {
    e.preventDefault()
    form.submit(async (v) => {
      let saved
      if (editing) {
        const payload = cleanPayload(
          Object.fromEntries(Object.entries(v).filter(([k]) => !locked(k))),
          initialValues(student),
        )
        if (!Object.keys(payload).length) return onOpenChange(false)
        saved = await studentService.update(student.student_id, payload)
        toast.success('Student updated', fullName(saved))
      } else {
        const base = cleanPayload({
          first_name: v.first_name, last_name: v.last_name, gender: v.gender, date_of_birth: v.date_of_birth,
          class_id: v.class_id, email: v.email, phone: v.phone, address: v.address,
        })
        base.uses_transport = v.uses_transport
        base.fee_plan = v.fee_plan
        if (v.parent_mode === 'existing') base.parent_id = v.parent_id.trim().toUpperCase()
        else {
          base.parent = cleanPayload({
            first_name: v.p_first_name, last_name: v.p_last_name, gender: v.p_gender, relation: v.p_relation,
            phone: v.p_phone, email: v.p_email, address: v.p_address, city: v.p_city,
          })
        }
        const res = await studentService.create(base)
        saved = res.student
        toast.success('Student admitted', `${fullName(saved)} · ${saved.student_id}`)
      }
      bump()
      onOpenChange(false)
      onSaved?.(saved)
    })
  }

  const P = (name) => errors[`parent.${name}`]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${fullName(student)}` : 'Admit a new student'}</DialogTitle>
            <DialogDescription>
              {editing ? `${student.student_id} · ${student.admission_no}` : 'A roll number and the fee schedule are created automatically.'}
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-6">
            <FormAlert message={form.formError} />
            <FormSection title="Student">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <BoundField form={form} isLocked={locked} name="first_name" label="First name" required>{(p) => <Input autoComplete="off" {...p} />}</BoundField>
                <BoundField form={form} isLocked={locked} name="last_name" label="Last name" required>{(p) => <Input autoComplete="off" {...p} />}</BoundField>
                <BoundField form={form} isLocked={locked} name="gender" label="Gender" required>
                  {(p) => (
                    <Select {...p}>
                      <option>Female</option>
                      <option>Male</option>
                      <option>Other</option>
                    </Select>
                  )}
                </BoundField>
                <BoundField form={form} isLocked={locked} name="date_of_birth" label="Date of birth" required>{(p) => <Input type="date" {...p} />}</BoundField>
                <FormField label="Class" required error={errors.class_id} hint={locked('class_id') ? 'Only an administrator can change this' : undefined}>
                  {(p) => (
                    <ClassSelect {...p} value={values.class_id} onChange={(v) => form.setValue('class_id', v ?? '')} allLabel="Select a class" disabled={locked('class_id')} />
                  )}
                </FormField>
                {editing && (
                  <BoundField form={form} isLocked={locked} name="status" label="Status">
                    {(p) => (
                      <Select {...p}>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </Select>
                    )}
                  </BoundField>
                )}
              </div>
            </FormSection>

            <FormSection title="Contact">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <BoundField form={form} isLocked={locked} name="phone" label="Phone" hint="10-digit mobile number (optional)">{(p) => <Input inputMode="numeric" maxLength={10} {...p} />}</BoundField>
                <BoundField form={form} isLocked={locked} name="email" label="Email">{(p) => <Input type="email" {...p} />}</BoundField>
                <BoundField form={form} isLocked={locked} name="address" label="Address" className="sm:col-span-2" hint={editing ? undefined : "Leave empty to use the parent's address"}>
                  {(p) => <Input {...p} />}
                </BoundField>
                <label className="flex items-center gap-2 sm:col-span-2">
                  <input type="checkbox" className="size-4 accent-primary" checked={values.uses_transport} disabled={locked('uses_transport')} onChange={(e) => form.setValue('uses_transport', e.target.checked)} />
                  Uses school transport
                </label>
              </div>
            </FormSection>

            {!editing && (
              <FormSection title="Parent or guardian">
                <div className="flex gap-4" role="radiogroup" aria-label="Parent">
                  {[
                    ['new', 'New parent'],
                    ['existing', 'Existing parent (sibling)'],
                  ].map(([v, l]) => (
                    <label key={v} className="flex items-center gap-2">
                      <input type="radio" name="parent_mode" className="accent-primary" checked={values.parent_mode === v} onChange={() => form.setValue('parent_mode', v)} />
                      {l}
                    </label>
                  ))}
                </div>
                {values.parent_mode === 'existing' ? (
                  <BoundField form={form} isLocked={locked} name="parent_id" label="Parent ID" required hint="Find it on the sibling's profile, e.g. P0123">{(p) => <Input className="sm:max-w-xs" {...p} />}</BoundField>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" onChange={() => setTouchedParent(true)}>
                    <FormField label="First name" required error={P('first_name')}>{(p) => <Input {...p} {...field('p_first_name')} />}</FormField>
                    <FormField label="Last name" required error={P('last_name')}>{(p) => <Input {...p} {...field('p_last_name')} />}</FormField>
                    <FormField label="Relation" required error={P('relation')}>
                      {(p) => (
                        <Select {...p} {...field('p_relation')} onChange={(e) => {
                          form.setValue('p_relation', e.target.value)
                          if (e.target.value !== 'Guardian') form.setValue('p_gender', e.target.value === 'Father' ? 'Male' : 'Female')
                        }}>
                          <option>Father</option>
                          <option>Mother</option>
                          <option>Guardian</option>
                        </Select>
                      )}
                    </FormField>
                    <FormField label="Phone" required error={P('phone')}>{(p) => <Input inputMode="numeric" maxLength={10} {...p} {...field('p_phone')} />}</FormField>
                    <FormField label="Email" error={P('email')}>{(p) => <Input type="email" {...p} {...field('p_email')} />}</FormField>
                    <FormField label="City" required error={P('city')}>{(p) => <Input {...p} {...field('p_city')} />}</FormField>
                    <FormField label="Address" required error={P('address')} className="sm:col-span-2">{(p) => <Input {...p} {...field('p_address')} />}</FormField>
                  </div>
                )}
              </FormSection>
            )}

            {!editing && (
              <FormSection title="Fees">
                {!values.class_id ? (
                  <p className="text-muted-foreground">Select a class to see its fees.</p>
                ) : quote.error ? (
                  <FormAlert message={quote.error.message} />
                ) : quote.data && !quote.data.configured ? (
                  <FormAlert
                    message={`No ${quote.data.missing.join(' or ').toLowerCase()} fee is set for grade ${quote.data.grade}. Set it in Fees & Payments → Fee structure, then admit the student.`}
                  />
                ) : quote.data ? (
                  <>
                    <p className="text-[13px] text-muted-foreground">
                      {quote.data.charges.map((c) => `${c.fee_type} ${formatINR(c.quarterly_amount)} per quarter`).join(' · ')} ·{' '}
                      {formatINR(quote.data.annual_total)} per year. Only instalments due from today on are billed.
                    </p>
                    <FeePlanPicker plans={quote.data.plans} value={values.fee_plan} onChange={(v) => form.setValue('fee_plan', v)} />
                  </>
                ) : (
                  <p className="text-muted-foreground">Loading fees…</p>
                )}
              </FormSection>
            )}
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting || !planReady}>
              {form.submitting ? 'Saving…' : editing ? 'Save changes' : 'Admit student'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
