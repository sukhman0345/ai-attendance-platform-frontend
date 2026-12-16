import { ArrowUpRight } from 'lucide-react'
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

/** Hover, press and keyboard-focus feedback shared by every clickable card. */
export const clickableCard =
  'group cursor-pointer transition duration-150 hover:-translate-y-0.5 hover:border-primary-muted hover:shadow-panel active:translate-y-0 active:shadow-none'

/** A key figure. With `to` the whole card is a link to the records behind the number. */
export function StatCard({ label, value, hint, icon: Icon, tone = 'primary', loading, to, className }) {
  const body = (
    <>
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
        <p className="mt-2 text-lg font-semibold tracking-tight tabular-nums sm:text-2xl">{value}</p>
      )}
      {(hint || to) && (
        <div className="mt-1 flex items-end justify-between gap-2 text-[13px] text-muted-foreground">
          <p>{loading ? ' ' : hint}</p>
          {to && (
            <ArrowUpRight
              aria-hidden
              className="size-4 shrink-0 text-primary opacity-40 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          )}
        </div>
      )}
    </>
  )
  const style = cn('flex h-full flex-col rounded-xl border bg-surface p-4', to && clickableCard, className)
  return to ? (
    <Link to={to} className={style}>
      {body}
    </Link>
  ) : (
    <div className={style}>{body}</div>
  )
}
