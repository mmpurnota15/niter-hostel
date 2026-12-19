'use client'

import { useEffect, useState, type ReactNode } from 'react'

import { Navbar } from '@/components/dashboard/navbar'
import { Sidebar } from '@/components/dashboard/sidebar'

export function DashboardShell({ children }: { children: ReactNode }) {
  const [isNavOpen, setIsNavOpen] = useState(false)

  useEffect(() => {
    if (!isNavOpen) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsNavOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isNavOpen])

  return (
    <div className="flex min-h-dvh bg-[#f7f9f6]">
      <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:shrink-0">
        <Sidebar />
      </div>

      {isNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setIsNavOpen(false)}
          />
          <Sidebar className="relative shadow-xl" onClose={() => setIsNavOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenNav={() => setIsNavOpen(true)} />
        <main className="flex-1 bg-[radial-gradient(ellipse_at_top_left,rgba(220,239,225,.38),transparent_44%),linear-gradient(180deg,#f8faf7_0%,#f5f8f4_100%)] p-4 sm:p-6 lg:p-8"><div className="mx-auto w-full max-w-[1600px]">{children}</div></main>
      </div>
    </div>
  )
}
