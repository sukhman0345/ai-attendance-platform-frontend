import { useEffect } from 'react'
import { PasswordInput } from '@/components/auth/PasswordInput'
import { FormAlert } from '@/components/common/FormAlert'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/context/ToastContext'
import { useForm } from '@/hooks/useForm'
import { userService } from '@/services/userService'
import { PASSWORD_HINT } from './ChangePasswordCard'

/** Admin sets a new password for someone who has forgotten theirs. */
export function ResetPasswordDialog({ user, onOpenChange }) {
  const toast = useToast()
  const form = useForm({ new_password: '', confirm: '' })

  useEffect(() => {
    if (user) {
      form.setValues({ new_password: '', confirm: '' })
      form.setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const onSubmit = (e) => {
    e.preventDefault()
    if (form.values.new_password !== form.values.confirm) {
      form.setErrors({ confirm: 'The passwords do not match.' })
      return
    }
    form.submit(async (v) => {
      await userService.resetPassword(user.user_id, v.new_password)
      toast.success('Password reset', `Give ${user.full_name} the new password in person. They have been signed out everywhere.`)
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={Boolean(user)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={onSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
            <DialogDescription>
              {user?.full_name} ({user?.username}) will be signed out of every device.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="grid gap-4">
            <FormAlert message={form.formError} />
            <FormField label="New password" error={form.errors.new_password} hint={PASSWORD_HINT}>
              {(p) => <PasswordInput {...p} {...form.field('new_password')} autoComplete="new-password" />}
            </FormField>
            <FormField label="Repeat new password" error={form.errors.confirm}>
              {(p) => <PasswordInput {...p} {...form.field('confirm')} autoComplete="new-password" />}
            </FormField>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting || !form.values.new_password}>
              {form.submitting ? 'Saving…' : 'Reset password'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
