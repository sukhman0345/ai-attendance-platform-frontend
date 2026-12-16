import { useEffect, useState } from 'react'
import { Outlet, useLocation, useMatches } from 'react-router-dom'
import { ChatWidget } from '@/components/chatbot/ChatWidget'
import { FeedbackWidget } from '@/components/feedback/FeedbackWidget'
import { Brand } from '@/components/layout/Brand'
import { Header } from '@/components/layout/Header'
import { Sidebar, SidebarNav } from '@/components/layout/Sidebar'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useLocalStorage } from '@/hooks/useLocalStorage'

export function AppLayout() {
  const [collapsed, setCollapsed] = useLocalStorage('school.sidebar.collapsed', false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const matches = useMatches()
  const title = [...matches].reverse().find((m) => m.handle?.title)?.handle.title ?? ''

  useEffect(() => {
    document.title = title ? `${title} · Attendance Platform` : 'Attendance Platform'
  }, [title])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only z-50 rounded bg-surface px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="lg:hidden">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="flex h-14 items-center border-b px-4">
            <Brand />
          </div>
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={title} onOpenMenu={() => setMobileOpen(true)} />
        <main id="main" className="mx-auto w-full min-w-0 max-w-[1400px] flex-1 px-4 py-5 pb-36 sm:px-6 sm:pt-6">
          <Outlet />
        </main>
      </div>

      <FeedbackWidget pageTitle={title} />
      <ChatWidget />
    </div>
  )
}
