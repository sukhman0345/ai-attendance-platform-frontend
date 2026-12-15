import { KeyRound } from 'lucide-react'
import { PasswordInput } from '@/components/auth/PasswordInput'
import { FormAlert } from '@/components/common/FormAlert'
import { FormField } from '@/components/common/FormField'
import { InfoList } from '@/components/common/InfoList'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { useForm } from '@/hooks/useForm'
import { formatDateTime } from '@/lib/utils'
import { authService } from '@/services/authService'

const EMPTY = { current_password: '', new_password: '', confirm: '' }
export const PASSWORD_HINT = 'At least 8 characters, with a letter and a number'

/** The signed-in user's details and a change-password form. */
export function AccountCard() {
  const session = useSession()
  const toast = useToast()
  const form = useForm(EMPTY)
  const { values, errors } = form
  const user = session.user

  const onSubmit = (e) => {
    e.preventDefault()
    if (values.new_password !== values.confirm) {
      form.setErrors({ confirm: 'The new passwords do not match.' })
      return
    }
    form.submit(async (v) => {
      const res = await authService.changePassword(v.current_password, v.new_password)
      session.applyToken(res) // the old token stopped working
      form.reset()
      toast.success('Password changed', 'Other devices signed in to this account have been signed out.')
    })
  }

  return (
    <Card id="account" className="scroll-mt-20">
      <CardHeader>
        <div>
          <CardTitle>Your account</CardTitle>
          <CardDescription>Signed in until {formatDateTime(session.expiresAt)}</CardDescription>
        </div>
        <Badge tone={session.isAdmin ? 'primary' : 'neutral'} className="capitalize">
          {session.role}
        </Badge>
      </CardHeader>
      <CardContent>
        <InfoList
          columns={3}
          items={[
            { label: 'Name', value: user?.full_name },
            { label: 'Username', value: user?.username },
            { label: 'Email', value: <span className="break-all">{user?.email}</span> },
            ...(user?.teacher_id ? [{ label: 'Teacher ID', value: user.teacher_id }] : []),
            { label: 'Last sign-in', value: formatDateTime(user?.last_login_at) },
          ]}
        />
      </CardContent>
      <form onSubmit={onSubmit} noValidate>
        <CardContent className="border-t pt-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
            <KeyRound className="size-4 text-muted-foreground" /> Change password
          </h3>
          <FormAlert message={form.formError} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Current password" error={errors.current_password}>
              {(p) => <PasswordInput {...p} {...form.field('current_password')} autoComplete="current-password" />}
            </FormField>
            <FormField label="New password" error={errors.new_password} hint={PASSWORD_HINT}>
              {(p) => <PasswordInput {...p} {...form.field('new_password')} autoComplete="new-password" />}
            </FormField>
            <FormField label="Repeat new password" error={errors.confirm}>
              {(p) => <PasswordInput {...p} {...form.field('confirm')} autoComplete="new-password" />}
            </FormField>
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" disabled={form.submitting || !values.current_password || !values.new_password}>
            {form.submitting ? 'Saving…' : 'Change password'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
