import { motion } from 'framer-motion'
import { ArrowUp, Minus, SquarePen } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { useChat } from '@/context/ChatContext'
import { useSession } from '@/context/SessionContext'
import { cn } from '@/lib/utils'
import { AssistantMark } from './AssistantMark'
import { ChatMessage, TypingIndicator } from './ChatMessage'
import { SUGGESTED_PROMPTS } from './toolLabels'

export function ChatPanel({ onClose }) {
  const chat = useChat()
  const session = useSession()
  const [text, setText] = useState('')
  const scrollRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [chat.messages.length, chat.sending])

  // Auto-grow the input up to ~5 lines.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }, [text])

  const submit = (value = text) => {
    if (!value.trim() || chat.sending) return
    chat.send(value)
    setText('')
  }

  const status = chat.status
  const statusText = !status
    ? 'Connecting…'
    : status.unreachable
      ? 'Server unavailable'
      : status.configured
        ? 'Answers from live school records'
        : 'AI model not configured'

  return (
    <motion.section
      role="dialog"
      aria-label="AI School Assistant"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.98 }}
      transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ transformOrigin: 'bottom right' }}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className={cn(
        'fixed z-40 flex flex-col overflow-hidden bg-surface shadow-float',
        'inset-0 sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[min(640px,calc(100dvh-8rem))] sm:w-[400px] sm:rounded-2xl sm:border',
      )}
    >
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <AssistantMark className="size-5" active={chat.sending} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold tracking-tight">School Assistant</h2>
          <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <span
              className={cn(
                'size-1.5 rounded-full',
                status?.configured ? 'bg-success' : status ? 'bg-warning' : 'bg-muted-foreground',
              )}
            />
            {statusText}
          </p>
        </div>
        <Tooltip content="New conversation">
          <Button variant="ghost" size="icon-sm" onClick={chat.clear} disabled={!chat.messages.length} aria-label="New conversation">
            <SquarePen />
          </Button>
        </Tooltip>
        <Tooltip content="Minimise">
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close assistant">
            <Minus />
          </Button>
        </Tooltip>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-4 py-4 scrollbar-thin" aria-live="polite">
        {chat.messages.length === 0 ? (
          <Welcome name={session.role === "teacher" ? session.name : null} onPick={submit} />
        ) : (
          chat.messages.map((m) => (
            <ChatMessage key={m.id} message={m} actions={chat.actions} onDecide={chat.decide} onRetry={chat.retry} />
          ))
        )}
        {chat.sending && <TypingIndicator />}
      </div>

      <form
        className="border-t p-3"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <div className="flex items-end gap-2 rounded-xl border border-input bg-surface px-3 py-2 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15">
          <label htmlFor="chat-input" className="sr-only">
            Message the assistant
          </label>
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder="Ask about students, attendance, fees…"
            className="max-h-[120px] flex-1 resize-none bg-transparent py-1 leading-snug outline-none placeholder:text-muted-foreground/70"
          />
          <Button type="submit" size="icon-sm" className="rounded-lg" disabled={!text.trim() || chat.sending} aria-label="Send">
            <ArrowUp />
          </Button>
        </div>
        <p className="mt-2 px-1 text-[11.5px] text-muted-foreground">
          Answers come from school records. Changes are only saved after you confirm them.
        </p>
      </form>
    </motion.section>
  )
}

function Welcome({ name, onPick }) {
  const first = name?.split(' ')[0]
  return (
    <div className="pt-2">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <AssistantMark className="size-6" />
      </span>
      <h3 className="mt-3 text-base font-semibold tracking-tight">Hello{first ? `, ${first}` : ''}</h3>
      <p className="mt-1 text-muted-foreground">
        I can look up students, attendance, fees, exams and timetables, and prepare changes for you to confirm.
      </p>
      <p className="mt-5 mb-2 text-xs font-medium text-muted-foreground">Try asking</p>
      <ul className="space-y-1.5">
        {SUGGESTED_PROMPTS.map((p) => (
          <li key={p}>
            <button
              type="button"
              onClick={() => onPick(p)}
              className="w-full rounded-lg border px-3 py-2 text-left transition-colors hover:border-primary-muted hover:bg-primary-soft/60"
            >
              {p}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
