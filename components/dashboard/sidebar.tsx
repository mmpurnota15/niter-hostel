'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  DoorOpen, LayoutDashboard, History, KeyRound, MessageSquareWarning, ChartNoAxesCombined,
  ShieldCheck, Megaphone, UtensilsCrossed, Users, UserRoundCog, GraduationCap, CreditCard, X,
  type LucideIcon,
} from 'lucide-react'
import { SignOutButton } from '@/components/auth/sign-out-button'
import { HostelLogo } from '@/components/hostel-logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type NavigationItem = { label: string; href: string; icon: LucideIcon; current?: boolean }
type NavigationGroup = { title: string; items: NavigationItem[] }
const navigationGroups: NavigationGroup[] = [
  { title: 'Overview', items: [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, current: true },
    { label: 'Analytics & Reports', href: '/dashboard/reports', icon: ChartNoAxesCombined },
  ] },
  { title: 'People & Rooms', items: [
    { label: 'Students', href: '/dashboard/students', icon: Users },
    { label: 'Rooms', href: '/dashboard/rooms', icon: DoorOpen },
    { label: 'Staff', href: '/dashboard/staff', icon: UserRoundCog },
    { label: 'Login Accounts', href: '/dashboard/accounts', icon: KeyRound },
    { label: 'Admission Applications', href: '/dashboard/admissions', icon: GraduationCap },
  ] },
  { title: 'Hostel Services', items: [
    { label: 'Meal System', href: '/dashboard/meals', icon: UtensilsCrossed },
    { label: 'Payments & Receipts', href: '/dashboard/payments', icon: CreditCard },
    { label: 'Complaints', href: '/dashboard/complaints', icon: MessageSquareWarning },
    { label: 'Notice Board', href: '/dashboard/announcements', icon: Megaphone },
  ] },
  { title: 'Security & Logs', items: [
    { label: 'Security Records', href: '/dashboard/security', icon: ShieldCheck },
    { label: 'Activity Log', href: '/dashboard/activity-log', icon: History },
  ] },
]
type SidebarProps = { className?: string; onClose?: () => void }

export function Sidebar({ className, onClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className={cn('flex h-full w-[252px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground', className)}>
      <div className="flex min-h-[104px] flex-col items-center justify-center gap-2 border-b border-sidebar-border px-5 py-5 text-center">
        <HostelLogo className="size-12 rounded-xl bg-white/10 text-white" />
        <div className="leading-tight">
          <p className="text-lg font-bold tracking-wide">NITER</p>
          <p className="text-xs text-white/75">Girls Hostel Portal</p>
        </div>
        {onClose && <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close navigation" className="absolute right-3 top-3 text-white hover:bg-white/10"><X /></Button>}
      </div>
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 pb-3">
        {navigationGroups.map(({ title, items }) => (
          <div key={title} className="mb-3">
            <p className="px-3 pb-2 pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">{title}</p>
            <div className="space-y-1">
              {items.map(({ label, href, icon: Icon }) => {
                const current = href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
                return (
                  <Link key={label} href={href} aria-current={current ? 'page' : undefined}
                    onClick={onClose}
                    className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors duration-150',
                      current ? 'bg-[#DCEAF5] text-[#173B5E] font-semibold' : 'text-white/75 hover:bg-white/[0.07] hover:text-white')}>
                    <Icon aria-hidden="true" className="size-[18px] shrink-0" />{label}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-3"><SignOutButton /></div>
    </aside>
  )
}
