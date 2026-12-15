import { useId } from 'react'
import { Label } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/** Label + control + error. The child receives id / aria props via render function. */
export function FormField({ label, error, hint, required, className, children }) {
  const id = useId()
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-danger"> *</span>}
      </Label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export function FormSection({ title, children }) {
  return (
    <fieldset className="grid gap-4">
      {title && <legend className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</legend>}
      {children}
    </fieldset>
  )
}

/** FormField bound to a useForm() instance. Defined at module level so inputs keep focus. */
export function BoundField({ form, name, label, required, hint, className, isLocked, lockedHint = 'Only an administrator can change this', children }) {
  const locked = isLocked?.(name) ?? false
  return (
    <FormField label={label} required={required} hint={locked ? lockedHint : hint} error={form.errors[name]} className={className}>
      {(p) => children({ ...p, ...form.field(name), disabled: locked })}
    </FormField>
  )
}
