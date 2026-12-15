import { RouterProvider } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ChatProvider } from '@/context/ChatContext'
import { DataVersionProvider } from '@/context/DataVersionContext'
import { SessionProvider } from '@/context/SessionContext'
import { ToastProvider } from '@/context/ToastContext'
import { router } from '@/routes'

export default function App() {
  return (
    <SessionProvider>
      <DataVersionProvider>
        <ToastProvider>
          <TooltipProvider delayDuration={300}>
            <ChatProvider>
              <RouterProvider router={router} />
            </ChatProvider>
          </TooltipProvider>
        </ToastProvider>
      </DataVersionProvider>
    </SessionProvider>
  )
}
