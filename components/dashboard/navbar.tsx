import { ShieldCheck, Menu } from 'lucide-react'

import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { Button } from '@/components/ui/button'
import { warden } from '@/lib/hostel-data'

type NavbarProps = {
  onOpenNav: () => void
}

export function Navbar({ onOpenNav }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6 sm:px-6">
      <Button variant="ghost" size="icon" className="rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#176548] lg:hidden" onClick={onOpenNav} aria-label="Open navigation">
        <Menu />
      </Button>

      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#315c47]">
        <ShieldCheck aria-hidden="true" className="size-4" />
        Warden workspace
      </div>

      <div className="ml-auto flex items-center gap-3 border-l border-slate-200 pl-4">
        <InitialsAvatar name={warden.name} className="size-9 ring-2 ring-slate-100" />
        <div className="hidden leading-tight sm:block">
          <p className="text-sm font-semibold text-slate-800">{warden.name}</p>
          <p className="text-xs text-slate-500">{warden.role}</p>
        </div>
      </div>
    </header>
  )
}
