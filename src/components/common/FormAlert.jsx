import { CircleAlert } from 'lucide-react'

export function FormAlert({ message }) {
  if (!message) return null
  return (
    <p role="alert" className="mb-4 flex items-start gap-2 rounded-md border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] text-danger">
      <CircleAlert className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  )
}
