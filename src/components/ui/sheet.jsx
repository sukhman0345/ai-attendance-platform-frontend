import { Dialog as D } from 'radix-ui'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export const Sheet = D.Root
export const SheetTrigger = D.Trigger
export const SheetClose = D.Close
export const SheetTitle = D.Title
export const SheetDescription = D.Description

/** Side panel built on Radix Dialog (focus trap, Esc, aria). */
export function SheetContent({ side = 'right', className, children, hideClose, ...props }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-[#101814]/40" />
      <D.Content
        className={cn(
          'fixed inset-y-0 z-50 flex w-full flex-col bg-surface shadow-float focus:outline-none',
          side === 'right' ? 'right-0 max-w-xl border-l' : 'left-0 max-w-[280px] border-r',
          className,
        )}
        {...props}
      >
        {children}
        {!hideClose && (
          <D.Close
            className="absolute top-3.5 right-3.5 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-4" />
          </D.Close>
        )}
      </D.Content>
    </D.Portal>
  )
}
