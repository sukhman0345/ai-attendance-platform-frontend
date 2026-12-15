import { CircleAlert, Inbox, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/misc'
import { cn } from '@/lib/utils'

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-5" />
      </span>
      <p className="mt-3 font-medium">{title}</p>
      {description && <p className="mt-1 max-w-sm text-[13px] text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry, className, compact }) {
  const offline = error?.code === 'network'
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center px-6 text-center',
        compact ? 'py-6' : 'py-12',
        className,
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-danger-soft text-danger">
        <CircleAlert className="size-5" />
      </span>
      <p className="mt-3 font-medium">{offline ? 'Server unavailable' : 'Could not load this data'}</p>
      <p className="mt-1 max-w-sm text-[13px] text-muted-foreground">{error?.message ?? 'Unexpected error.'}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RotateCcw /> Try again
        </Button>
      )}
    </div>
  )
}

export function TableSkeleton({ rows = 6, cols = 4 }) {
  return (
    <div className="divide-y" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4 px-5 py-3">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={cn('h-4', c === 0 ? 'w-40' : 'w-20 flex-1')} />
          ))}
        </div>
      ))}
    </div>
  )
}

/**
 * Standard loading / error / empty handling around a data block.
 *   <QueryState query={q} skeleton={<TableSkeleton />} isEmpty={(d) => !d.items.length} empty={{ title }}>
 *     {(data) => ...}
 *   </QueryState>
 */
export function QueryState({ query, children, skeleton, isEmpty, empty, errorCompact }) {
  const { data, error, loading, reload } = query
  if (error && data === undefined) return <ErrorState error={error} onRetry={reload} compact={errorCompact} />
  if (data === undefined) return skeleton ?? <TableSkeleton />
  if (isEmpty?.(data)) return <EmptyState {...empty} />
  return (
    <div className={cn('transition-opacity', loading && 'opacity-60')} aria-busy={loading}>
      {children(data)}
    </div>
  )
}
