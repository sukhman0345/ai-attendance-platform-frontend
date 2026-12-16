import { motion, useReducedMotion } from 'framer-motion'
import { MessageSquarePlus } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Tooltip } from '@/components/ui/tooltip'
import { useChat } from '@/context/ChatContext'
import { FeedbackDialog } from './FeedbackDialog'

/** Floating feedback button, just above the assistant's. Hidden while the chat panel is open. */
export function FeedbackWidget({ pageTitle }) {
  const { open: chatOpen } = useChat()
  const { pathname } = useLocation()
  const still = useReducedMotion()
  const [open, setOpen] = useState(false)

  return (
    <>
      {!chatOpen && (
        <motion.div
          className="fixed right-6 bottom-[5.25rem] z-40 sm:right-8 sm:bottom-[5.75rem]"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1, y: still ? 0 : [0, -4, 0] }}
          transition={{ duration: 0.2, y: { duration: 1.6, repeat: Infinity, repeatDelay: 7, ease: 'easeInOut' } }}
        >
          <Tooltip content="Send feedback" side="left">
            <motion.button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Send feedback"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className="flex size-10 items-center justify-center rounded-full border bg-surface text-primary shadow-float transition-colors hover:border-primary-muted hover:bg-primary-soft"
            >
              <MessageSquarePlus className="size-[18px]" />
            </motion.button>
          </Tooltip>
        </motion.div>
      )}
      <FeedbackDialog open={open} onOpenChange={setOpen} page={pathname} pageTitle={pageTitle} />
    </>
  )
}
