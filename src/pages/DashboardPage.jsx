import { CalendarCheck, Users, UserRound, Wallet } from 'lucide-react'
import { AttendanceTrendChart, FeeCollectionChart, Legend } from '@/components/charts/Charts'
import { CHART } from '@/components/charts/theme'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { ErrorState } from '@/components/common/States'
import {
  CardLink, ChartSkeleton, RecentActivity, RecentAdmissions, TrendLegend, UpcomingExams,
} from '@/components/dashboard/DashboardCards'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/misc'
import { useSession } from '@/context/SessionContext'
import { useApi } from '@/hooks/useApi'
import { formatDate, formatINR, formatLongDate, formatNumber, formatPct } from '@/lib/utils'
import { dashboardService } from '@/services/dashboardService'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function DashboardPage() {
  const session = useSession()
  const summary = useApi((signal) => dashboardService.summary({ signal }), [])
  const trend = useApi((signal) => dashboardService.attendanceTrend(30, {}, { signal }), [])
  const collection = useApi((signal) => dashboardService.feeCollection({ signal }), [])
  const admissions = useApi((signal) => dashboardService.recentAdmissions(6, { signal }), [])
  const exams = useApi((signal) => dashboardService.upcomingExams({ signal }), [])
  const activity = useApi((signal) => dashboardService.recentActivity(8, { signal }), [session.role], { enabled: session.isAdmin })
  const s = summary.data

  return (
    <>
      <PageHeader
        title={session.role === 'teacher' ? `${greeting()}, ${session.name.split(' ')[0]}` : greeting()}
        description={s ? `Here is the school at a glance · ${formatLongDate(s.as_of)}` : 'Here is the school at a glance'}
      />

      {summary.error && !s ? (
        <Card>
          <ErrorState error={summary.error} onRetry={summary.reload} />
        </Card>
      ) : (
        <section aria-label="Key figures" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <StatCard
            label="Students"
            icon={Users}
            loading={!s}
            value={s && formatNumber(s.active_students)}
            hint={s && `${s.classes} classes · ${formatNumber(s.parents)} families`}
            to="/students"
          />
          <StatCard
            label="Teachers"
            icon={UserRound}
            tone="info"
            loading={!s}
            value={s && formatNumber(s.teachers)}
            hint={s && `1 teacher per ${Math.round(s.active_students / s.teachers)} students`}
            to="/teachers"
          />
          <StatCard
            label="Attendance today"
            icon={CalendarCheck}
            tone={s?.latest_day_attendance_pct < 85 ? 'warning' : 'primary'}
            loading={!s}
            value={s && formatPct(s.latest_day_attendance_pct)}
            hint={s && `Last marked ${formatDate(s.latest_attendance_date)}`}
            to="/attendance"
          />
          <StatCard
            label="Overdue fees"
            icon={Wallet}
            tone="danger"
            loading={!s}
            value={s && formatINR(s.total_overdue_amount)}
            hint={s && `${formatNumber(s.students_with_overdue_fees)} students`}
            to="/fees"
          />
        </section>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Attendance overview</CardTitle>
              <CardDescription>
                School-wide, last 30 school days
                {s && ` · ${formatNumber(s.students_below_attendance_threshold)} students below ${s.attendance_threshold}%`}
              </CardDescription>
            </div>
            <CardLink to="/attendance">Attendance</CardLink>
          </CardHeader>
          <CardContent>
            {trend.error && !trend.data ? (
              <ErrorState error={trend.error} onRetry={trend.reload} compact />
            ) : trend.data ? (
              <>
                <AttendanceTrendChart data={trend.data} />
                <div className="mt-3">
                  <TrendLegend overall={s?.overall_attendance_pct} />
                </div>
              </>
            ) : (
              <ChartSkeleton />
            )}
          </CardContent>
        </Card>

        <UpcomingExams query={exams} />

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Fee collection</CardTitle>
              <CardDescription>{collection.data ? `Academic year ${collection.data.academic_year}` : 'Academic year'}</CardDescription>
            </div>
            <CardLink to="/fees">Fees</CardLink>
          </CardHeader>
          <CardContent>
            {collection.error && !collection.data ? (
              <ErrorState error={collection.error} onRetry={collection.reload} compact />
            ) : collection.data ? (
              <>
                <div className="flex items-baseline justify-between">
                  <p className="text-2xl font-semibold tracking-tight tabular-nums">{formatINR(collection.data.collected)}</p>
                  <p className="text-[13px] text-muted-foreground">of {formatINR(collection.data.total_due)}</p>
                </div>
                <Progress value={collection.data.collection_pct} className="mt-2" />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {formatPct(collection.data.collection_pct)} collected · {formatINR(collection.data.overdue)} overdue
                </p>
                <div className="mt-4">
                  <FeeCollectionChart terms={collection.data.terms} height={190} />
                </div>
                <div className="mt-2">
                  <Legend items={[{ label: 'Collected', color: CHART.primary }, { label: 'Outstanding', color: CHART.neutral }]} />
                </div>
              </>
            ) : (
              <ChartSkeleton height={300} />
            )}
          </CardContent>
        </Card>

        <RecentAdmissions query={admissions} />
      </div>

      {session.isAdmin && (
        <div className="mt-4">
          <RecentActivity query={activity} />
        </div>
      )}
    </>
  )
}
