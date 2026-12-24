'use client'

export function PrintReportButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted print:hidden">
      Print / Save as PDF
    </button>
  )
}
