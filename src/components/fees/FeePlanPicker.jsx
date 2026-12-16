import { cn, formatDate, formatINR } from '@/lib/utils'

export const PLAN_NAMES = { full_year: 'Full year', quarterly: 'Quarterly', monthly: 'Monthly' }

function describe(option) {
  if (!option.available) return option.note
  if (!option.instalments.length) return 'Nothing left to bill this year'
  const [first] = option.instalments
  if (option.plan === 'full_year') return `${formatINR(option.total)} at once`
  return `${formatINR(first.amount)} each · next due ${formatDate(first.due_date)}`
}

/** Payment plans as radio cards. `plans` comes from the fee quote; unavailable ones say what is missing. */
export function FeePlanPicker({ plans, value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Payment plan" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {plans.map((o) => (
        <label
          key={o.plan}
          className={cn(
            'flex cursor-pointer flex-col rounded-lg border px-3 py-2.5 transition-colors hover:border-primary-muted has-focus-visible:ring-3 has-focus-visible:ring-primary/15',
            value === o.plan && 'border-primary bg-primary-soft/50',
            !o.available && 'cursor-not-allowed opacity-60 hover:border-border',
          )}
        >
          <span className="flex items-center gap-2 font-medium">
            <input type="radio" name="fee_plan" className="accent-primary" disabled={!o.available} checked={value === o.plan} onChange={() => onChange(o.plan)} />
            {PLAN_NAMES[o.plan]}
          </span>
          <span className="mt-1 text-xs text-muted-foreground">{describe(o)}</span>
        </label>
      ))}
    </div>
  )
}
