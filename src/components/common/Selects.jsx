import { Select } from '@/components/ui/input'
import { useClasses, useSubjects } from '@/hooks/useReferenceData'
import { classLabel } from '@/lib/utils'

export function ClassSelect({ value, onChange, allLabel = 'All classes', grade, ...props }) {
  const classes = useClasses().filter((c) => !grade || c.grade === Number(grade))
  return (
    <Select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} {...props}>
      {allLabel && <option value="">{allLabel}</option>}
      {classes.map((c) => (
        <option key={c.class_id} value={c.class_id}>
          {classLabel(c.class_id, true)}
          {c.stream !== 'General' ? ` · ${c.stream}` : ''}
        </option>
      ))}
    </Select>
  )
}

export function GradeSelect({ value, onChange, allLabel = 'All grades', ...props }) {
  return (
    <Select value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)} {...props}>
      {allLabel && <option value="">{allLabel}</option>}
      {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
        <option key={g} value={g}>
          Grade {g}
        </option>
      ))}
    </Select>
  )
}

export function SubjectSelect({ value, onChange, allLabel = 'All subjects', ...props }) {
  const subjects = useSubjects()
  return (
    <Select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} {...props}>
      {allLabel && <option value="">{allLabel}</option>}
      {subjects.map((s) => (
        <option key={s.subject_id} value={s.subject_id}>
          {s.name}
        </option>
      ))}
    </Select>
  )
}
