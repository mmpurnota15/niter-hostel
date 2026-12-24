import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRightLeft, DoorOpen, History, UserRound } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Room Allocation History | NITER Girls Hostel' }

export default async function RoomHistoryPage() {
  await requireRole('admin')
  const supabase = await createClient()
  const { data: history, error } = await supabase
    .from('room_allocation_history')
    .select('history_id, student_name, university_id, previous_room_number, new_room_number, changed_at')
    .order('changed_at', { ascending: false })
    .limit(500)

  if (error) {
    console.error('Room allocation history query failed:', error.message)
    throw new Error('Could not load room allocation history. Make sure the room history database migration has been applied.')
  }

  const rows = history ?? []
  const assignments = rows.filter((row) => !row.previous_room_number && row.new_room_number).length
  const moves = rows.filter((row) => row.previous_room_number && row.new_room_number).length
  const removals = rows.filter((row) => row.previous_room_number && !row.new_room_number).length

  return (
    <DashboardShell>
      <div className="space-y-6">
        <header className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
          <Link href="/dashboard/rooms" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" /> Back to Room Management
          </Link>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Accommodation · Audit trail</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><History className="size-5" /></div>
            <div><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Room Allocation History</h1><p className="mt-1 text-sm text-muted-foreground">A record of room assignments, moves and removals.</p></div>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-3">
          <article className="rounded-2xl border border-border bg-card p-5 shadow-sm"><div className="flex items-center gap-2 text-sm text-muted-foreground"><UserRound className="size-4" /> First assignments</div><p className="mt-2 text-2xl font-semibold tabular-nums">{assignments}</p></article>
          <article className="rounded-2xl border border-border bg-card p-5 shadow-sm"><div className="flex items-center gap-2 text-sm text-muted-foreground"><ArrowRightLeft className="size-4" /> Room changes</div><p className="mt-2 text-2xl font-semibold tabular-nums">{moves}</p></article>
          <article className="rounded-2xl border border-border bg-card p-5 shadow-sm"><div className="flex items-center gap-2 text-sm text-muted-foreground"><DoorOpen className="size-4" /> Unassignments</div><p className="mt-2 text-2xl font-semibold tabular-nums">{removals}</p></article>
        </div>

        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-semibold">Allocation records</h2>
            <p className="mt-1 text-sm text-muted-foreground">Showing the latest {rows.length} changes, newest first.</p>
          </div>
          {rows.length === 0 ? (
            <div className="p-10 text-center">
              <History className="mx-auto size-8 text-muted-foreground/60" />
              <p className="mt-3 font-medium">No room changes recorded yet</p>
              <p className="mt-1 text-sm text-muted-foreground">New assignments and future room changes will appear here automatically.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><th className="px-5 py-3 font-semibold">Date & time</th><th className="px-5 py-3 font-semibold">Student</th><th className="px-5 py-3 font-semibold">University ID</th><th className="px-5 py-3 font-semibold">Previous room</th><th className="px-5 py-3 font-semibold">New room</th><th className="px-5 py-3 font-semibold">Change</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((row) => {
                    const change = !row.previous_room_number ? 'Assigned' : !row.new_room_number ? 'Unassigned' : 'Moved'
                    const date = new Date(row.changed_at)
                    return (
                      <tr key={row.history_id} className="transition-colors hover:bg-muted/30">
                        <td className="whitespace-nowrap px-5 py-4"><span className="block font-medium">{date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span><span className="text-xs text-muted-foreground">{date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span></td>
                        <td className="px-5 py-4 font-medium">{row.student_name}</td>
                        <td className="px-5 py-4 text-muted-foreground">{row.university_id}</td>
                        <td className="px-5 py-4">{row.previous_room_number ? `Room ${row.previous_room_number}` : <span className="text-muted-foreground">—</span>}</td>
                        <td className="px-5 py-4">{row.new_room_number ? `Room ${row.new_room_number}` : <span className="text-muted-foreground">—</span>}</td>
                        <td className="px-5 py-4"><span className={change === 'Unassigned' ? 'rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground' : 'rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary'}>{change}</span></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}
