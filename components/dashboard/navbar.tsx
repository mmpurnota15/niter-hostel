import { Bell, Menu, Search } from 'lucide-react'

import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { warden } from '@/lib/hostel-data'

type NavbarProps = {
  onOpenNav: () => void
}

export function Navbar({ onOpenNav }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center gap-3 border-b border-[#dfe8df]/80 bg-[#fffefa]/85 px-4 shadow-[0_4px_20px_rgba(24,55,39,.045)] backdrop-blur-2xl sm:px-6">
      <Button variant="ghost" size="icon" className="rounded-xl text-[#587361] hover:bg-[#edf4ee] hover:text-[#245b3d] lg:hidden" onClick={onOpenNav} aria-label="Open navigation">
        <Menu />
      </Button>

      <div role="search" className="relative max-w-xl flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          placeholder="Search students, rooms, visitors..."
          aria-label="Search students, rooms and visitors"
          className="h-11 rounded-xl border-[#dfe8df] bg-[#f5f8f5] pl-9 text-sm shadow-sm transition focus-visible:border-[#a9c7b0] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#4e9a68]/20"
        />
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <Button variant="ghost" size="icon" className="relative rounded-xl text-[#587361] transition-colors hover:bg-[#edf4ee] hover:text-[#245b3d]" aria-label="Notifications">
          <Bell />
          <span
            aria-hidden="true"
            className="absolute top-2 right-2 size-2 rounded-full bg-destructive ring-2 ring-background"
          />
        </Button>

        <div className="flex items-center gap-3 border-l border-[#e2e9e2] pl-4">
          <InitialsAvatar name={warden.name} className="size-10 ring-2 ring-[#e5eee6]" />
          <div className="sr-only leading-tight sm:not-sr-only">
            <p className="text-sm font-semibold text-[#234333]">{warden.name}</p>
            <p className="text-xs text-[#7b887f]">{warden.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
