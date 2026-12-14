'use client'

import { useState, type ReactNode } from 'react'

export function ResolvedComplaintsToggle({ count, children }: { count: number; children: ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <section className="space-y-3 border-t pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6">
        <div>
          <h3 className="font-semibold">Resolved Complaints</h3>
          <p className="text-xs text-muted-foreground">Completed complaints are kept as history.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
        >
          {open ? 'Hide Resolved' : `View Resolved (${count})`}
        </button>
      </div>
      {open ? children : null}
    </section>
  )
}
