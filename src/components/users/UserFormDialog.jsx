import { useEffect } from 'react'
import { PasswordInput } from '@/components/auth/PasswordInput'
import { FormAlert } from '@/components/common/FormAlert'
import { BoundField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input, Select } from '@/components/ui/input'
import { useToast } from '@/context/ToastContext'
import { useApi } from '@/hooks/useApi'
import { cleanPayload, useForm } from '@/hooks/useForm'
import { fullName } from '@/lib/utils'
import { teacherService } from '@/services/teacherService'
import { userService } from '@/services/userService'
import { PASSWORD_HINT } from './ChangePasswordCard'

function initialValues(user) {
  if (user) {
    const { full_name, email, role, teacher_id, status } = user
    return { full_name, email, role, teacher_id: teacher_id ?? '', status }
  }
  return { username: '', full_name: '', email: '', role: 'teacher', teacher_id: '', password: '' }
}

/** Create an account, or edit one (name, email, role, teacher link, status). Admins only. */
export function UserFormDialog({ open, onOpenChange, user, takenTeacherIds, onSaved }) {
  const editing = Boolean(user)
  const toast = useToast()
  const form = useForm(initialValues(user))
  const { values } = form
  const teachers = useApi((signal) => teacherService.list({ status: 'active', limit: 200 }, { signal }), [], { enabled: open })

  useEffect(() => {
    if (open) {
      form.setValues(initialValues(user))
      form.setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user])

  // Picking a teacher fills in their name and email for a new account.
  const pickTeacher = (e) => {
    const id = e.target.value
    form.setValue('teacher_id', id)
    const t = teachers.data?.items.find((x) => x.teacher_id === id)
    if (t && !editing) {
      form.setValues((v) => ({ ...v, teacher_id: id, full_name: fullName(t), email: t.email, username: v.username || t.email.split('@')[0] }))
    }
  }

  const available = (teachers.data?.items ?? []).filter((t) => !takenTeacherIds.has(t.teacher_id) || t.teacher_id === user?.teacher_id)

  const onSubmit = (e) => {
    e.preventDefault()
    form.submit(async (v) => {
      const data = { ...v, teacher_id: v.role === 'teacher' ? v.teacher_id || null : null }
      const saved = editing ? await userService.update(user.user_id, cleanPayload(data, initialValues(user))) : await userService.create(cleanPayload(data))
      toast.success(editing ? 'Account updated' : 'Account created', editing ? saved.username : `${saved.username} can now sign in`)
      onSaved?.(saved)
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <form onSubmit={onSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${user.username}` : 'Add account'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Changes to role and status apply on the user’s next request.' : 'Teachers can only see and change what their role allows.'}
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="grid gap-4">
            <FormAlert message={form.formError} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <BoundField form={form} name="role" label="Role" required>
                {(p) => (
                  <Select {...p}>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Administrator</option>
                  </Select>
                )}
              </BoundField>
              {values.role === 'teacher' && (
                <BoundField form={form} name="teacher_id" label="Teacher" required>
                  {(p) => (
                    <Select {...p} onChange={pickTeacher} disabled={teachers.loading}>
                      <option value="">
                        {teachers.loading ? 'Loading…' : available.length ? 'Select a teacher' : 'Every active teacher has an account'}
                      </option>
                      {available.map((t) => (
                        <option key={t.teacher_id} value={t.teacher_id}>
                          {fullName(t)} ({t.teacher_id})
                        </option>
                      ))}
                    </Select>
                  )}
                </BoundField>
              )}
              {!editing && (
                <BoundField form={form} name="username" label="Username" required hint="Lowercase, e.g. firstname.lastname">
                  {(p) => <Input {...p} autoCapitalize="none" spellCheck={false} autoComplete="off" />}
                </BoundField>
              )}
              <BoundField form={form} name="full_name" label="Full name" required>
                {(p) => <Input {...p} />}
              </BoundField>
              <BoundField form={form} name="email" label="Email" required className="sm:col-span-2">
                {(p) => <Input {...p} type="email" autoComplete="off" />}
              </BoundField>
              {editing ? (
                <BoundField form={form} name="status" label="Status">
                  {(p) => (
                    <Select {...p}>
                      <option value="active">Active: can sign in</option>
                      <option value="inactive">Inactive: signed out, cannot sign in</option>
                    </Select>
                  )}
                </BoundField>
              ) : (
                <BoundField form={form} name="password" label="Initial password" required hint={PASSWORD_HINT}>
                  {(p) => <PasswordInput {...p} autoComplete="new-password" />}
                </BoundField>
              )}
            </div>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting}>
              {form.submitting ? 'Saving…' : editing ? 'Save changes' : 'Create account'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
