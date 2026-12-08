import Link from 'next/link'
import {
  CreditCard,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  MessageSquareWarning,
  UtensilsCrossed,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'

import { HostelLogo } from '@/components/hostel-logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { hostel } from '@/lib/hostel-data'

type NavigationItem = {
  label: string
  href: string
  icon: LucideIcon
  current?: boolean
}

const navigationItems: NavigationItem[] = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, current: true },
  { label: 'Students', href: '#active-students', icon: Users },
  { label: 'Rooms', href: '#', icon: DoorOpen },
  { label: 'Payments', href: '#', icon: CreditCard },
  { label: 'Meal System', href: '#', icon: UtensilsCrossed },
  { label: 'Complaints', href: '#recent-complaints', icon: MessageSquareWarning },
]

type SidebarProps = {
  className?: string
  onClose?: () => void
}

export function Sidebar({ className, onClose }: SidebarProps) {
  return (
    <aside
      className={cn(
        'flex h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar',
        className,
      )}
    >
      <div className="flex h-16 items-center justify-between gap-3 border-b border-sidebar-border px-5">
        <div className="flex items-center gap-3">
          <HostelLogo />
          <div className="leading-tight">
            <p className="text-sm font-semibold text-sidebar-foreground">{hostel.name}</p>
            <p className="text-xs text-muted-foreground">{hostel.tagline}</p>
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close navigation">
            <X />
          </Button>
        )}
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-1 p-3">
        {navigationItems.map(({ label, href, icon: Icon, current }) => (
          <Link
            key={label}
            href={href}
            aria-current={current ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              current
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <Link
          href="/login"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <LogOut aria-hidden="true" className="size-4 shrink-0" />
          Sign out
        </Link>
      </div>
    </aside>
  )
}
