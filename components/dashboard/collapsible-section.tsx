'use client'

import { useState, type ReactNode } from 'react'

export function CollapsibleSection({
  title,
  description,
  count,
  children,
  itemLabel,
}: {
  title: string
  description: string
  count: number
  children: ReactNode
  itemLabel: string
}) {
  const [open, setOpen] = useState(false)

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          className="rounded-xl border border-[#d7e5da] bg-[#f5f9f5] px-4 py-2.5 text-sm font-semibold text-[#285b3e] shadow-sm transition-colors hover:bg-[#eaf3ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e9a68]"
        >
          {open ? `Hide ${itemLabel}` : `View ${itemLabel} (${count})`}
        </button>
      </div>
      {open ? children : null}
    </section>
  )
}
