import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GlobalSearch } from './GlobalSearch'
import { Notifications } from './Notifications'
import { UserMenu } from './UserMenu'

export function Header({ title, onOpenMenu }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-surface/95 px-4 backdrop-blur-sm sm:px-6">
      <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" onClick={onOpenMenu} aria-label="Open navigation">
        <Menu className="size-5" />
      </Button>
      <p className="min-w-0 truncate font-semibold tracking-tight max-sm:hidden" aria-hidden>
        {title}
      </p>
      <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-2">
        <GlobalSearch className="w-full max-w-xs" />
        <Notifications />
        <UserMenu />
      </div>
    </header>
  )
}
