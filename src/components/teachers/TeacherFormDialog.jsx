import { useEffect } from 'react'
import { FormAlert } from '@/components/common/FormAlert'
import { BoundField, FormField } from '@/components/common/FormField'
import { SubjectSelect } from '@/components/common/Selects'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input, Select } from '@/components/ui/input'
import { useDataVersion } from '@/context/DataVersionContext'
import { useToast } from '@/context/ToastContext'
import { cleanPayload, useForm } from '@/hooks/useForm'
import { fullName } from '@/lib/utils'
import { teacherService } from '@/services/teacherService'

function initialValues(t) {
  if (t) {
    const { first_name, last_name, email, phone, subject_id, designation, qualification, status } = t
    return { first_name, last_name, email, phone, subject_id, designation, qualification, status }
  }
  return { first_name: '', last_name: '', gender: 'Female', date_of_birth: '', email: '', phone: '', subject_id: '', designation: 'TGT', qualification: '', date_of_joining: '' }
}

export function TeacherFormDialog({ open, onOpenChange, teacher, onSaved }) {
  const editing = Boolean(teacher)
  const { bump } = useDataVersion()
  const toast = useToast()
  const form = useForm(initialValues(teacher))
  const { values, errors } = form

  useEffect(() => {
    if (open) {
      form.setValues(initialValues(teacher))
      form.setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, teacher])

  const onSubmit = (e) => {
    e.preventDefault()
    form.submit(async (v) => {
      const saved = editing
        ? await teacherService.update(teacher.teacher_id, cleanPayload(v, initialValues(teacher)))
        : await teacherService.create(cleanPayload(v))
      toast.success(editing ? 'Teacher updated' : 'Teacher added', `${fullName(saved)} · ${saved.teacher_id}`)
      bump()
      onOpenChange(false)
      onSaved?.(saved)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${fullName(teacher)}` : 'Add a teacher'}</DialogTitle>
            <DialogDescription>{editing ? teacher.teacher_id : 'Class and subject assignments are managed from the class page.'}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <FormAlert message={form.formError} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <BoundField form={form} name="first_name" label="First name" required>{(p) => <Input {...p} />}</BoundField>
              <BoundField form={form} name="last_name" label="Last name" required>{(p) => <Input {...p} />}</BoundField>
              {!editing && (
                <>
                  <BoundField form={form} name="gender" label="Gender" required>
                    {(p) => (
                      <Select {...p}>
                        <option>Female</option>
                        <option>Male</option>
                        <option>Other</option>
                      </Select>
                    )}
                  </BoundField>
                  <BoundField form={form} name="date_of_birth" label="Date of birth" required>{(p) => <Input type="date" {...p} />}</BoundField>
                </>
              )}
              <BoundField form={form} name="email" label="Email" required>{(p) => <Input type="email" {...p} />}</BoundField>
              <BoundField form={form} name="phone" label="Phone" required>{(p) => <Input inputMode="numeric" maxLength={10} {...p} />}</BoundField>
              <FormField label="Main subject" required error={errors.subject_id}>
                {(p) => <SubjectSelect {...p} value={values.subject_id} onChange={(v) => form.setValue('subject_id', v ?? '')} allLabel="Select a subject" />}
              </FormField>
              <BoundField form={form} name="designation" label="Designation" required hint="PRT primary · TGT up to Class 10 · PGT Classes 11–12">
                {(p) => (
                  <Select {...p}>
                    <option value="PRT">PRT — Primary Teacher</option>
                    <option value="TGT">TGT — Trained Graduate Teacher</option>
                    <option value="PGT">PGT — Post Graduate Teacher</option>
                  </Select>
                )}
              </BoundField>
              <BoundField form={form} name="qualification" label="Qualification" required className="sm:col-span-2">{(p) => <Input placeholder="e.g. M.Sc, B.Ed" {...p} />}</BoundField>
              {editing ? (
                <BoundField form={form} name="status" label="Status" hint="A teacher must be unassigned before being made inactive">
                  {(p) => (
                    <Select {...p}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </Select>
                  )}
                </BoundField>
              ) : (
                <BoundField form={form} name="date_of_joining" label="Date of joining" hint="Defaults to today">{(p) => <Input type="date" {...p} />}</BoundField>
              )}
            </div>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting}>
              {form.submitting ? 'Saving…' : editing ? 'Save changes' : 'Add teacher'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
