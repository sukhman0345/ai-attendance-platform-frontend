import { Badge } from '@/components/ui/badge'

const MAP = {
  // attendance
  present: ['success', 'Present'],
  late: ['info', 'Late'],
  absent: ['danger', 'Absent'],
  excused: ['warning', 'Excused'],
  // fees
  paid: ['success', 'Paid'],
  partial: ['warning', 'Partial'],
  pending: ['neutral', 'Pending'],
  overdue: ['danger', 'Overdue'],
  // records
  active: ['success', 'Active'],
  inactive: ['neutral', 'Inactive'],
  completed: ['neutral', 'Completed'],
  scheduled: ['primary', 'Scheduled'],
}

export function StatusBadge({ status, className }) {
  if (!status) return <Badge tone="outline" className={className}>Not marked</Badge>
  const [tone, label] = MAP[status] ?? ['neutral', status]
  return (
    <Badge tone={tone} className={className}>
      {label}
    </Badge>
  )
}

export function FeeStatusBadge({ fee, today }) {
  const overdue = fee.status !== 'paid' && fee.due_date < today
  return <StatusBadge status={overdue ? 'overdue' : fee.status} />
}

export function GradeBadge({ grade }) {
  const tone = grade === 'AB' ? 'neutral' : /^A/.test(grade) ? 'success' : /^B/.test(grade) ? 'primary' : /^C/.test(grade) ? 'info' : grade === 'D' ? 'warning' : 'danger'
  return <Badge tone={tone}>{grade}</Badge>
}

export function AttendancePct({ value, threshold = 75 }) {
  const tone = value < threshold ? 'text-danger' : value < 85 ? 'text-warning' : 'text-foreground'
  return <span className={`font-medium tabular-nums ${tone}`}>{value?.toFixed(1)}%</span>
}
