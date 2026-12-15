import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { Tooltip } from '@/components/ui/tooltip'
import { useChat } from '@/context/ChatContext'
import { cn } from '@/lib/utils'
import { AssistantMark } from './AssistantMark'
import { ChatPanel } from './ChatPanel'

/** Global floating assistant: rendered once in the app layout, visible on every page. */
export function ChatWidget() {
  const { open, setOpen, pendingCount, sending } = useChat()

  // Ctrl/Cmd + J toggles the assistant.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  return (
    <>
      <AnimatePresence>{open && <ChatPanel onClose={() => setOpen(false)} />}</AnimatePresence>

      <Tooltip content={open ? 'Close assistant' : 'AI School Assistant  ·  Ctrl J'} side="left">
        <motion.button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close AI School Assistant' : 'Open AI School Assistant'}
          aria-expanded={open}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          className={cn(
            'fixed right-4 bottom-4 z-50 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-float sm:right-6 sm:bottom-6',
            open && 'max-sm:hidden',
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <X className="size-6" />
              </motion.span>
            ) : (
              <motion.span key="mark" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.15 }}>
                <AssistantMark className="size-7" active={sending} />
              </motion.span>
            )}
          </AnimatePresence>
          {pendingCount > 0 && !open && (
            <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full border-2 border-canvas bg-chart-2 text-[10px] font-semibold text-white">
              {pendingCount}
            </span>
          )}
        </motion.button>
      </Tooltip>
    </>
  )
}
