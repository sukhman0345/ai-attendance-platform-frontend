import { Tooltip as T } from 'radix-ui'
import { cn } from '@/lib/utils'

export const TooltipProvider = T.Provider

export function Tooltip({ content, side = 'top', children, disabled }) {
  if (disabled || !content) return children
  return (
    <T.Root>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content
          side={side}
          sideOffset={6}
          className={cn('z-50 rounded-md bg-foreground px-2 py-1 text-xs font-medium text-white shadow-panel')}
        >
          {content}
        </T.Content>
      </T.Portal>
    </T.Root>
  )
}
