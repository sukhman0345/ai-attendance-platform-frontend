import { Ban, Check, CircleCheck, CircleX, Clock, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmailPreview } from '@/components/notifications/EmailPreview'
import { cn } from '@/lib/utils'

const FIELD_LABELS = { amount_paid: 'Amount paid', class_id: 'Class', date_of_birth: 'Date of birth', uses_transport: 'Transport' }
const label = (k) => FIELD_LABELS[k] ?? k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())
const show = (v) => (v === null || v === undefined || v === '' ? '—' : String(v))

const STATES = {
  executed: { icon: CircleCheck, text: 'Done', className: 'text-success' },
  rejected: { icon: Ban, text: 'Cancelled', className: 'text-muted-foreground' },
  failed: { icon: CircleX, text: 'Not saved', className: 'text-danger' },
  expired: { icon: Clock, text: 'Expired', className: 'text-muted-foreground' },
}

export function PendingActionCard({ action, onDecide }) {
  const changes = action.preview?.changes
  const exceptions = action.preview?.exceptions
  const email = action.preview?.email
  const done = STATES[action.state]
  return (
    <div className={cn('mt-2 rounded-lg border bg-surface', action.state === 'pending' && 'border-primary-muted')}>
      <div className="flex items-start gap-2.5 px-3 pt-3">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">Change needs your confirmation</p>
          <p className="mt-0.5 leading-snug">{action.summary}</p>
        </div>
      </div>

      {changes && Object.keys(changes).length > 0 && (
        <dl className="mx-3 mt-2.5 divide-y rounded-md border text-[12.5px]">
          {Object.entries(changes).map(([field, [from, to]]) => (
            <div key={field} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] gap-2 px-2.5 py-1.5">
              <dt className="text-muted-foreground">{label(field)}</dt>
              <dd className="min-w-0 break-words">
                <span className="text-muted-foreground line-through decoration-muted-foreground/50">{show(from)}</span>
                <span className="px-1 text-muted-foreground">→</span>
                <span className="font-medium">{show(to)}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}

      {email && <EmailPreview email={email} className="mx-3 mt-2.5" />}

      {exceptions?.length > 0 && (
        <ul className="mx-3 mt-2.5 space-y-1 rounded-md border px-2.5 py-1.5 text-[12.5px]">
          {exceptions.slice(0, 6).map((e) => (
            <li key={e.student_id} className="flex justify-between gap-2">
              <span>{e.name}</span>
              <span className="text-muted-foreground capitalize">{e.status}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex items-center justify-end gap-2 border-t px-3 py-2">
        {done ? (
          <span className={cn('mr-auto flex items-center gap-1.5 text-[13px] font-medium', done.className)}>
            <done.icon className="size-4" /> {done.text}
          </span>
        ) : (
          <>
            <Button variant="ghost" size="sm" disabled={action.busy} onClick={() => onDecide(action.action_id, false)}>
              Cancel
            </Button>
            <Button size="sm" disabled={action.busy} onClick={() => onDecide(action.action_id, true)}>
              <Check /> {action.busy ? (email ? 'Sending…' : 'Saving…') : email ? 'Confirm & send' : 'Confirm'}
            </Button>
          </>
        )}
      </div>
      {action.state === 'failed' && action.resultMessage && (
        <p className="px-3 pb-2.5 text-[12.5px] text-danger">{action.resultMessage}</p>
      )}
    </div>
  )
}
