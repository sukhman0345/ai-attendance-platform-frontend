import { cn } from '@/lib/utils'

const OPTIONS = [
  { value: 'present', short: 'P', label: 'Present', active: 'bg-success text-white' },
  { value: 'late', short: 'L', label: 'Late', active: 'bg-info text-white' },
  { value: 'absent', short: 'A', label: 'Absent', active: 'bg-danger text-white' },
  { value: 'excused', short: 'E', label: 'Excused', active: 'bg-warning text-white' },
]

/** Compact segmented control for one student's attendance status. */
export function StatusPicker({ value, onChange, name }) {
  return (
    <div role="radiogroup" aria-label={`Attendance for ${name}`} className="inline-flex rounded-md border bg-surface p-0.5">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          title={o.label}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-7 min-w-8 rounded px-2 text-xs font-semibold transition-colors',
            value === o.value ? o.active : 'text-muted-foreground hover:bg-muted',
          )}
        >
          <span aria-hidden className="sm:hidden">{o.short}</span>
          <span className="max-sm:sr-only">{o.label}</span>
        </button>
      ))}
    </div>
  )
}
