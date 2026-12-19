import Link from 'next/link'
import {
  DoorOpen, LayoutDashboard, History, KeyRound, MessageSquareWarning,
  ShieldCheck, Megaphone, UtensilsCrossed, Users, UserRoundCog, X,
  type LucideIcon,
} from 'lucide-react'
import { SignOutButton } from '@/components/auth/sign-out-button'
import { HostelLogo } from '@/components/hostel-logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { hostel } from '@/lib/hostel-data'

type NavigationItem = { label: string; href: string; icon: LucideIcon; current?: boolean }
const navigationItems: NavigationItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, current: true },
  { label: 'Students', href: '/dashboard/students', icon: Users },
  { label: 'Rooms', href: '/dashboard/rooms', icon: DoorOpen },
  { label: 'Staff', href: '/dashboard/staff', icon: UserRoundCog },
  { label: 'Login Accounts', href: '/dashboard/accounts', icon: KeyRound },
  { label: 'Meal System', href: '/dashboard/meals', icon: UtensilsCrossed },
  { label: 'Complaints', href: '/dashboard/complaints', icon: MessageSquareWarning },
  { label: 'Notice Board', href: '/dashboard/announcements', icon: Megaphone },
  { label: 'Security Records', href: '/dashboard/security', icon: ShieldCheck },
  { label: 'Activity Log', href: '/dashboard/activity-log', icon: History },
]
type SidebarProps = { className?: string; onClose?: () => void }

export function Sidebar({ className, onClose }: SidebarProps) {
  return (
    <aside className={cn('flex h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground', className)}>
      <div className="flex min-h-28 flex-col items-center justify-center gap-2 border-b border-sidebar-border px-5 py-5 text-center">
        <HostelLogo className="size-12 rounded-xl bg-white/10 text-white" />
        <div className="leading-tight">
          <p className="text-lg font-bold tracking-wide">NITER</p>
          <p className="text-xs text-white/75">Girls Hostel Portal</p>
        </div>
        {onClose && <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close navigation" className="absolute right-3 top-3 text-white hover:bg-white/10"><X /></Button>}
      </div>
      <div className="px-5 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">Hostel Management</div>
      <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
        {navigationItems.map(({ label, href, icon: Icon, current }) => (
          <Link key={label} href={href} aria-current={current ? 'page' : undefined}
            className={cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              current ? 'bg-[#c5e7d2] text-[#123f34] shadow-sm' : 'text-white/85 hover:bg-white/10 hover:text-white')}>
            <Icon aria-hidden="true" className="size-[18px] shrink-0" />{label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-3"><SignOutButton /></div>
    </aside>
  )
}
