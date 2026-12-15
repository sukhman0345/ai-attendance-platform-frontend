import { cn } from '@/lib/utils'

/** The exact email that will be sent: recipient, subject and plain-text body. */
export function EmailPreview({ email, className }) {
  return (
    <div className={cn('overflow-hidden rounded-md border bg-surface text-[13px]', className)}>
      <dl className="divide-y border-b bg-muted/50">
        <div className="flex gap-2 px-3 py-1.5">
          <dt className="w-14 shrink-0 text-muted-foreground">To</dt>
          <dd className="min-w-0 break-all font-medium">{email.to}</dd>
        </div>
        <div className="flex gap-2 px-3 py-1.5">
          <dt className="w-14 shrink-0 text-muted-foreground">Subject</dt>
          <dd className="min-w-0 font-medium">{email.subject}</dd>
        </div>
      </dl>
      <pre className="scrollbar-thin max-h-72 overflow-y-auto px-3 py-2.5 font-sans leading-relaxed whitespace-pre-wrap">
        {email.body}
      </pre>
    </div>
  )
}
