import { CircleAlert, Info, LogIn } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { PasswordInput } from '@/components/auth/PasswordInput'
import { FormField } from '@/components/common/FormField'
import { Brand } from '@/components/layout/Brand'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useSession } from '@/context/SessionContext'

/** Only same-site paths, so ?next= cannot send the user to another website. */
function safeNext(value) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}

export default function LoginPage() {
  const session = useSession()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    document.title = 'Sign in · Attendance Platform'
  }, [])

  if (session.signedIn) return <Navigate to={next} replace />

  const submit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password) {
      setError('Enter your username and password.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await session.signIn(username.trim(), password)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err.message)
      setPassword('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Brand />
        </div>
        <Card>
          <CardContent className="p-6">
            <h1 className="text-lg font-semibold tracking-tight">Sign in</h1>
            <p className="mt-1 text-[13px] text-muted-foreground">Use your school account to continue.</p>

            {session.notice && !error && (
              <p role="status" className="mt-4 flex items-start gap-2 rounded-md border bg-muted px-3 py-2 text-[13px]">
                <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                {session.notice}
              </p>
            )}
            {error && (
              <p role="alert" className="mt-4 flex items-start gap-2 rounded-md border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] text-danger">
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}

            <form onSubmit={submit} className="mt-5 grid gap-4" noValidate>
              <FormField label="Username or email">
                {(p) => (
                  <Input
                    {...p}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    autoFocus
                  />
                )}
              </FormField>
              <FormField label="Password">
                {(p) => (
                  <PasswordInput {...p} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
                )}
              </FormField>
              <Button type="submit" disabled={busy} className="mt-1 w-full">
                <LogIn /> {busy ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Forgotten your password? Ask the school administrator to reset it.
        </p>
        {(import.meta.env.DEV || import.meta.env.VITE_SHOW_DEMO_LOGIN === 'true') && (
          <p className="mt-3 rounded-md border border-dashed px-3 py-2 text-center text-xs text-muted-foreground">
            Demo data: sign in as <span className="font-medium text-foreground">admin</span> or a teacher's email name
            (e.g. <span className="font-medium text-foreground">dhriti.nagarajan</span>). Demo password:{' '}
            <span className="font-medium text-foreground">School@2026</span>
          </p>
        )}
      </div>
    </main>
  )
}
