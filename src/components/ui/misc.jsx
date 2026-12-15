import { cn, initials } from '@/lib/utils'

export function Skeleton({ className, ...props }) {
  return <div className={cn('animate-pulse rounded-md bg-muted', className)} {...props} />
}

export function Separator({ className, vertical, ...props }) {
  return (
    <div
      role="separator"
      className={cn('shrink-0 bg-border', vertical ? 'h-full w-px' : 'h-px w-full', className)}
      {...props}
    />
  )
}

const avatarTones = ['bg-primary-soft text-primary', 'bg-info-soft text-info', 'bg-warning-soft text-warning', 'bg-muted text-foreground']

export function Avatar({ name, className }) {
  const tone = avatarTones[(name?.charCodeAt(0) ?? 0) % avatarTones.length]
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
        tone,
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}

export function Progress({ value = 0, tone = 'primary', className }) {
  const color = { primary: 'bg-primary', warning: 'bg-chart-2', danger: 'bg-danger', success: 'bg-success' }[tone]
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}>
      <div className={cn('h-full rounded-full transition-[width]', color)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}
