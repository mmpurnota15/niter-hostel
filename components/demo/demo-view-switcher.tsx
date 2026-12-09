'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'

const demoViews = [
  { label: 'Login', href: '/login' },
  { label: 'Admin', href: '/dashboard' },
  { label: 'Student', href: '/student' },
]

export function DemoViewSwitcher() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Demo views"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-border bg-background/95 p-1 shadow-lg backdrop-blur-md">
        <span className="hidden px-3 text-xs font-medium text-muted-foreground sm:block">
          Demo view
        </span>
        {demoViews.map((view) => {
          const isCurrent = pathname === view.href
          return (
            <Link
              key={view.href}
              href={view.href}
              aria-current={isCurrent ? 'page' : undefined}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                isCurrent
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {view.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
