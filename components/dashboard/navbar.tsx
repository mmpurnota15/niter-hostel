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
    <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-[#e2e9e2] bg-[#fffefa]/90 px-4 shadow-[0_3px_14px_rgba(24,55,39,.035)] backdrop-blur-xl sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenNav} aria-label="Open navigation">
        <Menu />
      </Button>

      <div role="search" className="relative max-w-md flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          placeholder="Search students, rooms, visitors..."
          aria-label="Search students, rooms and visitors"
          className="h-10 rounded-xl border-[#e2e9e2] bg-[#f7f9f6] pl-9 text-sm shadow-none placeholder:text-[#8b978e] focus-visible:bg-white"
        />
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <Button variant="ghost" size="icon" className="relative rounded-xl text-[#587361] hover:bg-[#edf4ee] hover:text-[#245b3d]" aria-label="Notifications">
          <Bell />
          <span
            aria-hidden="true"
            className="absolute top-2 right-2 size-2 rounded-full bg-destructive ring-2 ring-background"
          />
        </Button>

        <div className="flex items-center gap-3 border-l border-[#e2e9e2] pl-4">
          <InitialsAvatar name={warden.name} className="size-9" />
          <div className="sr-only leading-tight sm:not-sr-only">
            <p className="text-sm font-semibold text-[#234333]">{warden.name}</p>
            <p className="text-xs text-[#7b887f]">{warden.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
