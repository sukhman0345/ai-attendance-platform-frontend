import { CircleCheck, CircleX, Server } from 'lucide-react'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { AssistantMark } from '@/components/chatbot/AssistantMark'
import { InfoList } from '@/components/common/InfoList'
import { PageHeader } from '@/components/common/PageHeader'
import { AccountCard } from '@/components/users/ChangePasswordCard'
import { UserAccountsCard } from '@/components/users/UserAccountsCard'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/misc'
import { useSession } from '@/context/SessionContext'
import { useApi } from '@/hooks/useApi'
import { chatbotService } from '@/services/chatbotService'
import { API_BASE_URL, http } from '@/services/http'

export default function SettingsPage() {
  const { isAdmin } = useSession()
  const { hash } = useLocation()
  const ai = useApi((signal) => chatbotService.status({ signal }), [])
  const health = useApi((signal) => http.get('/health', null, { signal }), [])

  // /settings#account (from the account menu): bring that card into view.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash])

  return (
    <>
      <PageHeader title="Settings" description={isAdmin ? 'Your account, user accounts, assistant and connection' : 'Your account, assistant and connection'} />
      <div className="grid max-w-4xl gap-4">
        <AccountCard />
        {isAdmin && <UserAccountsCard />}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <AssistantMark className="size-5" />
              </span>
              <div>
                <CardTitle>AI School Assistant</CardTitle>
                <CardDescription>Configured on the server in the backend's .env file</CardDescription>
              </div>
            </div>
            {ai.data && (
              <Badge tone={ai.data.configured ? 'success' : 'warning'}>{ai.data.configured ? 'Configured' : 'Not configured'}</Badge>
            )}
          </CardHeader>
          <CardContent>
            {ai.data ? (
              <InfoList
                columns={3}
                items={[
                  { label: 'Provider', value: ai.data.provider },
                  { label: 'Model', value: <span className="break-all">{ai.data.model ?? '—'}</span> },
                  { label: 'Tools available', value: ai.data.tools },
                ]}
              />
            ) : ai.error ? (
              <p className="text-[13px] text-danger">{ai.error.message}</p>
            ) : (
              <Skeleton className="h-10" />
            )}
            <p className="mt-4 text-[13px] text-muted-foreground">
              The assistant can only use the backend's validated tools. It never edits records directly: every change it
              proposes waits for your confirmation and is recorded in the audit log.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Server className="size-5" />
              </span>
              <div>
                <CardTitle>Backend connection</CardTitle>
                <CardDescription className="break-all">{API_BASE_URL}</CardDescription>
              </div>
            </div>
            {health.data ? (
              <span className="flex items-center gap-1.5 text-[13px] font-medium text-success">
                <CircleCheck className="size-4" /> Online
              </span>
            ) : health.error ? (
              <span className="flex items-center gap-1.5 text-[13px] font-medium text-danger">
                <CircleX className="size-4" /> Offline
              </span>
            ) : null}
          </CardHeader>
        </Card>
      </div>
    </>
  )
}
