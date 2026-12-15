import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { formatINR, formatLongDate, formatPct, formatShortDate } from '@/lib/utils'
import { ChartTooltip } from './ChartTooltip'
import { axisProps, CHART } from './theme'

const trim = (n) => String(+n.toFixed(1))
const compactINR = (v) => (v >= 1e7 ? `₹${trim(v / 1e7)}Cr` : v >= 1e5 ? `₹${trim(v / 1e5)}L` : v >= 1e3 ? `₹${trim(v / 1e3)}k` : `₹${v}`)

/** Daily attendance % (area). */
export function AttendanceTrendChart({ data, height = 240, threshold = 75 }) {
  const min = Math.min(...data.map((d) => d.attendance_pct))
  return (
    <figure aria-label={`Daily attendance over ${data.length} school days, latest ${formatPct(data.at(-1)?.attendance_pct)}`}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="attFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.primary} stopOpacity={0.14} />
              <stop offset="100%" stopColor={CHART.primary} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={CHART.grid} />
          <XAxis dataKey="date" tickFormatter={formatShortDate} minTickGap={24} {...axisProps} />
          <YAxis domain={[Math.max(0, Math.floor(Math.min(min, threshold) / 5) * 5 - 5), 100]} tickFormatter={(v) => `${v}%`} width={48} {...axisProps} />
          <ReferenceLine y={threshold} stroke={CHART.amber} strokeDasharray="4 4" />
          <Tooltip
            cursor={{ stroke: CHART.grid }}
            content={<ChartTooltip labelFormatter={formatLongDate} valueFormatter={(v) => formatPct(v)} />}
          />
          <Area type="monotone" dataKey="attendance_pct" name="Attendance" stroke={CHART.primary} strokeWidth={2} fill="url(#attFill)" dot={false} isAnimationActive={false} activeDot={{ r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  )
}

/** Collected vs outstanding per fee term (stacked bars). */
export function FeeCollectionChart({ terms, height = 240 }) {
  return (
    <figure aria-label="Fee collection by term">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={terms} margin={{ top: 8, right: 8, left: -4, bottom: 0 }} barSize={36}>
          <CartesianGrid vertical={false} stroke={CHART.grid} />
          <XAxis dataKey="term" {...axisProps} />
          <YAxis tickFormatter={compactINR} width={56} {...axisProps} />
          <Tooltip cursor={{ fill: '#f4f4f0' }} content={<ChartTooltip valueFormatter={(v) => formatINR(v)} />} />
          <Bar isAnimationActive={false} dataKey="collected" name="Collected" stackId="a" fill={CHART.primary} />
          <Bar isAnimationActive={false} dataKey="outstanding" name="Outstanding" stackId="a" fill={CHART.neutral} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}

/** Attendance % per class; bars under the threshold are highlighted. */
export function ClassAttendanceChart({ rows, height = 260, threshold = 75 }) {
  const data = rows.map((r) => ({ ...r, label: r.class_id.replace(/^C0?/, '') }))
  const min = Math.min(...data.map((d) => d.attendance_pct))
  return (
    <figure aria-label="Attendance by class">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={CHART.grid} />
          <XAxis dataKey="label" interval={0} {...axisProps} tick={{ ...axisProps.tick, fontSize: 11 }} />
          <YAxis domain={[Math.max(0, Math.floor(min / 5) * 5 - 5), 100]} tickFormatter={(v) => `${v}%`} width={48} {...axisProps} />
          <ReferenceLine y={threshold} stroke={CHART.amber} strokeDasharray="4 4" />
          <Tooltip cursor={{ fill: '#f4f4f0' }} content={<ChartTooltip labelFormatter={(l) => `Class ${l}`} valueFormatter={(v) => formatPct(v)} />} />
          <Bar isAnimationActive={false} dataKey="attendance_pct" name="Attendance" radius={[3, 3, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.class_id} fill={d.attendance_pct < 85 ? CHART.amber : CHART.primary} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}

/** Students per grade band (A1 … E). */
export function GradeDistributionChart({ distribution, height = 220 }) {
  const data = Object.entries(distribution).map(([grade, count]) => ({ grade, count }))
  return (
    <figure aria-label="Grade distribution">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barSize={28}>
          <CartesianGrid vertical={false} stroke={CHART.grid} />
          <XAxis dataKey="grade" {...axisProps} />
          <YAxis allowDecimals={false} width={48} {...axisProps} />
          <Tooltip cursor={{ fill: '#f4f4f0' }} content={<ChartTooltip labelFormatter={(l) => `Grade ${l}`} />} />
          <Bar isAnimationActive={false} dataKey="count" name="Students" radius={[3, 3, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.grade} fill={['D', 'E'].includes(d.grade) ? CHART.amber : CHART.primary} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}

/** Average % per subject (horizontal bars). */
export function SubjectAveragesChart({ subjects }) {
  const height = Math.max(160, subjects.length * 34 + 20)
  return (
    <figure aria-label="Average score by subject">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={subjects} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }} barSize={14}>
          <CartesianGrid horizontal={false} stroke={CHART.grid} />
          <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} {...axisProps} />
          <YAxis type="category" dataKey="subject_name" width={120} {...axisProps} />
          <Tooltip cursor={{ fill: '#f4f4f0' }} content={<ChartTooltip valueFormatter={(v) => formatPct(v)} />} />
          <Bar isAnimationActive={false} dataKey="average_pct" name="Average" fill={CHART.primary} radius={[0, 3, 3, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}

export function Legend({ items }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span className={i.dashed ? 'h-0 w-3 border-t-2 border-dashed' : 'size-2.5 rounded-sm'} style={i.dashed ? { borderColor: i.color } : { background: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  )
}
