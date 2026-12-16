import { Check, MessageSquareText, Pencil, SquarePen, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/misc'
import { useChat } from '@/context/ChatContext'
import { useToast } from '@/context/ToastContext'
import { cn, formatDate } from '@/lib/utils'
import { chatbotService } from '@/services/chatbotService'

const PAGE = 50

function groupOf(value) {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const days = (start - new Date(value)) / 86_400_000 // negative: today
  if (days <= 0) return 'Today'
  if (days <= 1) return 'Yesterday'
  if (days <= 7) return 'Last 7 days'
  return 'Older'
}

function whenLabel(value) {
  const date = new Date(value)
  return ['Today', 'Yesterday'].includes(groupOf(value))
    ? date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : formatDate(date)
}

/** The user's saved conversations. Choosing one opens it where it was left off. */
export function ChatHistory({ onDone }) {
  const { conversationId, historyVersion, openConversation, deleteConversation, startNew } = useChat()
  const toast = useToast()
  const [page, setPage] = useState(null)
  const [limit, setLimit] = useState(PAGE)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [editing, setEditing] = useState(null) // { id, mode: 'rename' | 'delete', title, busy }

  useEffect(() => {
    const controller = new AbortController()
    chatbotService
      .conversations(limit, { signal: controller.signal })
      .then((res) => {
        setPage(res)
        setError(null)
      })
      .catch((err) => err.name !== 'AbortError' && setError(err.message))
    return () => controller.abort()
  }, [limit, attempt, historyVersion])

  const save = async () => {
    const { id, mode, title } = editing
    if (mode === 'rename' && !title.trim()) return
    setEditing((e) => ({ ...e, busy: true }))
    try {
      if (mode === 'delete') await deleteConversation(id)
      else await chatbotService.renameConversation(id, title.trim())
      setEditing(null)
      setAttempt((n) => n + 1)
    } catch (err) {
      setEditing((e) => e && { ...e, busy: false })
      toast.error(mode === 'delete' ? 'Could not delete the chat' : 'Could not rename the chat', err.message)
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="p-3 pb-1">
        <Button
          autoFocus
          variant="outline"
          className="w-full"
          onClick={() => {
            startNew()
            onDone()
          }}
        >
          <SquarePen /> New chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-3 scrollbar-thin">
        {error && (
          <div className="mt-3 rounded-lg border border-danger/20 bg-danger-soft/50 p-3">
            <p className="text-[13px] text-danger">{error}</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </Button>
          </div>
        )}
        {!page && !error && (
          <div className="mt-3 space-y-2" role="status" aria-label="Loading chat history">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        )}
        {page?.total === 0 && (
          <div className="px-4 py-12 text-center text-muted-foreground">
            <MessageSquareText className="mx-auto size-6" />
            <p className="mt-2 font-medium text-foreground">No chats yet</p>
            <p className="mt-0.5 text-[13px]">Your conversations are saved here, so you can continue them later.</p>
          </div>
        )}

        <ul>
          {page?.items.map((c, i, all) => {
            const id = c.conversation_id
            const group = groupOf(c.updated_at)
            const heading = (i === 0 || group !== groupOf(all[i - 1].updated_at)) && group
            const edit = editing?.id === id ? editing : null
            return (
              <li key={id}>
                {heading && <h3 className="px-2 pt-3 pb-1 text-xs font-medium text-muted-foreground">{heading}</h3>}
                {edit ? (
                  <form
                    className="flex items-center gap-1 rounded-lg bg-muted px-2 py-1.5"
                    onSubmit={(e) => {
                      e.preventDefault()
                      save()
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== 'Escape') return
                      e.stopPropagation() // Escape also closes the panel
                      setEditing(null)
                    }}
                  >
                    {edit.mode === 'rename' ? (
                      <Input
                        autoFocus
                        aria-label="Chat name"
                        maxLength={60}
                        value={edit.title}
                        onChange={(e) => setEditing({ ...edit, title: e.target.value })}
                        className="h-8 flex-1"
                      />
                    ) : (
                      <p className="min-w-0 flex-1 truncate text-[13px]">Delete “{c.title}”?</p>
                    )}
                    <Button
                      type="submit"
                      size="sm"
                      autoFocus={edit.mode === 'delete'}
                      variant={edit.mode === 'delete' ? 'destructive' : 'default'}
                      disabled={edit.busy}
                      aria-label={edit.mode === 'delete' ? 'Delete chat' : 'Save name'}
                    >
                      {edit.mode === 'delete' ? 'Delete' : <Check />}
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" onClick={() => setEditing(null)} aria-label="Cancel">
                      <X />
                    </Button>
                  </form>
                ) : (
                  <div className={cn('flex items-center rounded-lg hover:bg-muted', id === conversationId && 'bg-primary-soft/70')}>
                    <button
                      type="button"
                      aria-current={id === conversationId || undefined}
                      className="min-w-0 flex-1 rounded-lg px-2 py-2 text-left"
                      onClick={() => {
                        openConversation(id)
                        onDone()
                      }}
                    >
                      <span className="block truncate font-medium">{c.title}</span>
                      <span className="block text-xs text-muted-foreground">{whenLabel(c.updated_at)}</span>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground"
                      aria-label={`Rename ${c.title}`}
                      onClick={() => setEditing({ id, mode: 'rename', title: c.title })}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground"
                      aria-label={`Delete ${c.title}`}
                      onClick={() => setEditing({ id, mode: 'delete' })}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        {page && page.total > page.items.length && limit < 1000 && (
          <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setLimit(Math.min(limit + PAGE, 1000))}>
            Show older chats
          </Button>
        )}
      </div>
    </div>
  )
}
