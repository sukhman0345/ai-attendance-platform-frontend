import { ChevronDown, KeyRound, LogOut, Settings, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Avatar } from '@/components/ui/misc'
import { useSession } from '@/context/SessionContext'

export function UserMenu() {
  const session = useSession()
  const navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-md p-1 pr-1.5 hover:bg-muted" aria-label="Account menu">
        <Avatar name={session.name} />
        <span className="hidden text-left leading-tight md:block">
          <span className="block max-w-36 truncate text-[13px] font-medium">{session.name}</span>
          <span className="block text-xs text-muted-foreground capitalize">{session.role}</span>
        </span>
        <ChevronDown className="hidden size-4 text-muted-foreground md:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>
          Signed in as <span className="font-semibold text-foreground">{session.user?.username}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {session.role === 'teacher' && (
          <DropdownMenuItem onSelect={() => navigate(`/teachers/${session.userId}`)}>
            <UserRound /> My profile
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => navigate('/settings#account')}>
          <KeyRound /> Account & password
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate('/settings')}>
          <Settings /> Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            session.signOut('You have signed out.')
            navigate('/login', { replace: true }) // not back to this user's page for the next person
          }}
        >
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
