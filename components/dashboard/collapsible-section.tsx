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
          className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
        >
          {open ? `Hide ${itemLabel}` : `View ${itemLabel} (${count})`}
        </button>
      </div>
      {open ? children : null}
    </section>
  )
}
