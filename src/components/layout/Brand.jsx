import { cn } from '@/lib/utils'

export function Brand({ collapsed }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" fill="none" className="size-[18px]" aria-hidden>
          <path d="M2.8 9.2 12 4.8l9.2 4.4L12 13.6 2.8 9.2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M6.6 11.4v3.8c0 .9 2.4 2.2 5.4 2.2s5.4-1.3 5.4-2.2v-3.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
      <div className={cn('min-w-0 leading-tight', collapsed && 'sr-only')}>
        <p className="truncate font-semibold tracking-tight">Attendance Platform</p>
        <p className="truncate text-xs text-muted-foreground">Academic year 2026–27</p>
      </div>
    </div>
  )
}
