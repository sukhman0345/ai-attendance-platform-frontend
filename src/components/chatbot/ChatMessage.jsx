import { CircleAlert, Database, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AssistantMark } from './AssistantMark'
import { Markdown } from './Markdown'
import { PendingActionCard } from './PendingActionCard'
import { sourcesFrom } from './toolLabels'

export function ChatMessage({ message, actions, onDecide, onRetry }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 whitespace-pre-wrap text-primary-foreground">
          {message.content}
        </p>
      </div>
    )
  }

  if (message.error) {
    const notConfigured = message.code === 'ai_not_configured' || message.code === 'ai_provider_error'
    return (
      <div className="flex gap-2.5">
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-danger-soft text-danger">
          <CircleAlert className="size-4" />
        </span>
        <div className="min-w-0 rounded-2xl rounded-tl-md border border-danger/20 bg-danger-soft/50 px-3.5 py-2.5">
          <p className="font-medium text-danger">{notConfigured ? 'The assistant is unavailable' : 'Something went wrong'}</p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{message.error}</p>
          <Button variant="outline" size="sm" className="mt-2.5" onClick={() => onRetry(message)}>
            <RotateCcw /> Try again
          </Button>
        </div>
      </div>
    )
  }

  const sources = sourcesFrom(message.tools)
  return (
    <div className="flex gap-2.5">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
        <AssistantMark className="size-[18px]" animated={false} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-foreground">
          <Markdown>{message.content}</Markdown>
        </div>
        {sources.length > 0 && (
          <p className="mt-1.5 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            <Database className="size-3" />
            <span>Checked:</span>
            {sources.map((s, i) => (
              <span key={s}>
                {s}
                {i < sources.length - 1 && ','}
              </span>
            ))}
          </p>
        )}
        {message.actionIds?.map((id) => actions[id] && <PendingActionCard key={id} action={actions[id]} onDecide={onDecide} />)}
      </div>
    </div>
  )
}

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2.5" role="status" aria-live="polite">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
        <AssistantMark className="size-[18px]" active />
      </span>
      <span className="flex items-center gap-2 text-[13px] text-muted-foreground">
        Checking school records
        <span className="flex gap-0.5" aria-hidden>
          {[0, 0.15, 0.3].map((d) => (
            <span key={d} className="size-1 rounded-full bg-muted-foreground" style={{ animation: `typing 1.1s ${d}s infinite` }} />
          ))}
        </span>
      </span>
    </div>
  )
}
