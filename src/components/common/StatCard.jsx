import { Link } from 'react-router-dom'
import { Skeleton } from '@/components/ui/misc'
import { cn } from '@/lib/utils'

const tones = {
  primary: 'bg-primary-soft text-primary',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  neutral: 'bg-muted text-muted-foreground',
}

export function StatCard({ label, value, hint, icon: Icon, tone = 'primary', loading, to, className }) {
  const body = (
    <div className={cn('flex h-full flex-col rounded-xl border bg-surface p-4', to && 'transition-colors hover:border-input', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-muted-foreground">{label}</span>
        {Icon && (
          <span className={cn('flex size-7 items-center justify-center rounded-md', tones[tone])}>
            <Icon className="size-4" />
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-7 w-24" />
      ) : (
        <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      )}
      {hint && <p className="mt-1 text-[13px] text-muted-foreground">{loading ? ' ' : hint}</p>}
    </div>
  )
  return to ? (
    <Link to={to} className="block rounded-xl">
      {body}
    </Link>
  ) : (
    body
  )
}
