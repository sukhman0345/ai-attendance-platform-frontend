import { Bell, CalendarClock, MailWarning, TrendingDown, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useApi } from '@/hooks/useApi'
import { formatINR, formatNumber } from '@/lib/utils'
import { dashboardService } from '@/services/dashboardService'
import { notificationService } from '@/services/notificationService'

/** Alerts derived from live data (low attendance, overdue fees, exams). */
export function Notifications() {
  const navigate = useNavigate()
  const { data } = useApi((signal) => dashboardService.summary({ signal }), [])
  const review = useApi((signal) => notificationService.review({}, { signal }), [])
  const warnings = review.data?.counts
  const items = data
    ? [
        warnings?.ready > 0 && {
          icon: MailWarning,
          tone: 'text-warning',
          title: `${formatNumber(warnings.ready)} parent warning${warnings.ready === 1 ? '' : 's'} to review`,
          detail: warnings.new_today ? `${warnings.new_today} dropped below the threshold on the latest school day` : 'Nothing is sent until you approve',
          to: '/attendance/warnings',
        },
        data.students_below_attendance_threshold > 0 && {
          icon: TrendingDown,
          tone: 'text-danger',
          title: `${formatNumber(data.students_below_attendance_threshold)} students below ${data.attendance_threshold}% attendance`,
          to: '/reports?tab=low',
        },
        data.students_with_overdue_fees > 0 && {
          icon: Wallet,
          tone: 'text-warning',
          title: `${formatNumber(data.students_with_overdue_fees)} students with overdue fees`,
          detail: `${formatINR(data.total_overdue_amount)} outstanding`,
          to: '/fees',
        },
        ...data.upcoming_exams.slice(0, 2).map((e) => ({ icon: CalendarClock, tone: 'text-info', title: e, to: '/examinations' })),
      ].filter(Boolean)
    : []

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications (${items.length})`}>
          <Bell className="size-[18px]" />
          {items.length > 0 && <span className="absolute top-2 right-2 size-2 rounded-full border-2 border-surface bg-danger" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80">
        <DropdownMenuLabel>Needs attention</DropdownMenuLabel>
        {items.length === 0 && <p className="px-2 py-4 text-center text-[13px] text-muted-foreground">You're all caught up.</p>}
        {items.map((n) => (
          <DropdownMenuItem key={n.title} onSelect={() => navigate(n.to)} className="items-start py-2">
            <n.icon className={`mt-0.5 ${n.tone}`} />
            <span className="min-w-0">
              <span className="block leading-snug">{n.title}</span>
              {n.detail && <span className="block text-xs text-muted-foreground">{n.detail}</span>}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
