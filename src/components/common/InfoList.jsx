import { cn } from '@/lib/utils'

/** Definition list for profile details. items: [{ label, value }] */
export function InfoList({ items, className, columns = 2 }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-4', columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3', className)}>
      {items.filter(Boolean).map((i) => (
        <div key={i.label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{i.label}</dt>
          <dd className="mt-0.5 break-words">{i.value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
