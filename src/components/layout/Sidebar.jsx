import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { Tooltip } from '@/components/ui/tooltip'
import { useSession } from '@/context/SessionContext'
import { cn } from '@/lib/utils'
import { Brand } from './Brand'
import { NAV_SECTIONS, SETTINGS_ITEM } from './navigation'

function NavItem({ item, collapsed, onNavigate }) {
  const Icon = item.icon
  return (
    <Tooltip content={item.label} side="right" disabled={!collapsed}>
      <NavLink
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            'group relative flex h-9 items-center gap-3 rounded-md px-2.5 font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
            isActive && 'bg-primary-soft text-primary hover:bg-primary-soft hover:text-primary',
            collapsed && 'justify-center px-0',
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <span className="absolute top-2 bottom-2 -left-3 w-[3px] rounded-r bg-primary" aria-hidden />}
            <Icon className="size-[18px] shrink-0" />
            <span className={cn('truncate', collapsed && 'sr-only')}>{item.label}</span>
          </>
        )}
      </NavLink>
    </Tooltip>
  )
}

export function SidebarNav({ collapsed = false, onNavigate }) {
  const { isAdmin } = useSession()
  return (
    <nav aria-label="Main" className="flex flex-1 flex-col overflow-y-auto px-3 py-3 scrollbar-thin">
      {NAV_SECTIONS.map((section, i) => (
        <div key={section.label ?? i} className={cn(i > 0 && 'mt-5')}>
          {section.label && (
            <p className={cn('mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase', collapsed && 'sr-only')}>
              {section.label}
            </p>
          )}
          <div className="space-y-0.5">
            {section.items.filter((item) => isAdmin || !item.adminOnly).map((item) => (
              <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      ))}
      <div className="mt-auto pt-5">
        <NavItem item={SETTINGS_ITEM} collapsed={collapsed} onNavigate={onNavigate} />
      </div>
    </nav>
  )
}

export function Sidebar({ collapsed, onToggle }) {
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-surface transition-[width] duration-200 lg:flex',
        collapsed ? 'w-[68px]' : 'w-60',
      )}
    >
      <div className={cn('flex h-14 items-center border-b px-4', collapsed && 'justify-center px-0')}>
        <Brand collapsed={collapsed} />
      </div>
      <SidebarNav collapsed={collapsed} />
      <div className={cn('border-t p-3', collapsed && 'flex justify-center')}>
        <Tooltip content={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} side="right">
          <button
            onClick={onToggle}
            className="flex h-8 items-center gap-2 rounded-md px-2.5 text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            {!collapsed && 'Collapse'}
          </button>
        </Tooltip>
      </div>
    </aside>
  )
}
