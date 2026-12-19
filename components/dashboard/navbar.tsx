import { ShieldCheck, Menu } from 'lucide-react'

import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { Button } from '@/components/ui/button'
import { warden } from '@/lib/hostel-data'

type NavbarProps = {
  onOpenNav: () => void
}

export function Navbar({ onOpenNav }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center gap-3 border-b border-[#dfe8df]/80 bg-[#fffefa]/90 px-4 shadow-[0_4px_20px_rgba(24,55,39,.045)] backdrop-blur-2xl sm:px-6">
      <Button variant="ghost" size="icon" className="rounded-xl text-[#587361] hover:bg-[#edf4ee] hover:text-[#245b3d] lg:hidden" onClick={onOpenNav} aria-label="Open navigation">
        <Menu />
      </Button>

      <div className="flex items-center gap-2 rounded-full border border-[#dce8dd] bg-[#f5f8f5] px-3.5 py-2 text-xs font-semibold text-[#456b51]">
        <ShieldCheck aria-hidden="true" className="size-4" />
        Warden workspace
      </div>

      <div className="ml-auto flex items-center gap-3 border-l border-[#e2e9e2] pl-4">
        <InitialsAvatar name={warden.name} className="size-10 ring-2 ring-[#e5eee6]" />
        <div className="hidden leading-tight sm:block">
          <p className="text-sm font-semibold text-[#234333]">{warden.name}</p>
          <p className="text-xs text-[#7b887f]">{warden.role}</p>
        </div>
      </div>
    </header>
  )
}
