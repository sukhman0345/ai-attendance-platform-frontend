import { cn } from '@/lib/utils'

/**
 * The assistant's identity: a graduation cap above three "processing" dots.
 * The dots pulse in sequence when `active` (thinking), and breathe slowly otherwise.
 */
export function AssistantMark({ className, active = false, animated = true }) {
  const dot = (cx, delay) => (
    <circle
      cx={cx}
      cy="20.6"
      r="1.15"
      fill="currentColor"
      className={cn(animated && 'animate-node motion-reduce:animate-none')}
      style={animated ? { animationDelay: `${delay}s`, animationDuration: active ? '1.1s' : '2.4s' } : undefined}
    />
  )
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn('size-6', className)}>
      <path d="M2.8 9.2 12 4.8l9.2 4.4L12 13.6 2.8 9.2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path
        d="M6.6 11.4v3.5c0 .9 2.4 2.1 5.4 2.1s5.4-1.2 5.4-2.1v-3.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M21.2 9.2v4.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {dot(8.6, 0)}
      {dot(12, active ? 0.18 : 0.5)}
      {dot(15.4, active ? 0.36 : 1)}
    </svg>
  )
}
