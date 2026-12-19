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
    <section className="space-y-4 rounded-2xl border border-border/60 bg-card/50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          className="rounded-xl border border-[#d7e5da] bg-[#f5f9f5] px-4 py-2.5 text-sm font-semibold text-[#285b3e] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#eaf3ec] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e9a68]"
        >
          {open ? `Hide ${itemLabel}` : `View ${itemLabel} (${count})`}
        </button>
      </div>
      {open ? children : null}
    </section>
  )
}
