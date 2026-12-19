import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { updateIncidentStatus } from './actions'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Security Records | NITER Girls Hostel' }

function dateTime(value: string) {
  return new Date(value).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })
}

export default async function SecurityRecordsPage() {
  await requireRole('admin')
  const supabase = await createClient()
  const [{ data: visitors, error: visitorError }, { data: incidents, error: incidentError }, { count: insideCount, error: insideError }] = await Promise.all([
    supabase.from('visitor_register').select('visitor_id, visitor_name, visitor_phone, purpose, visiting_student_name, visiting_student_university_id, room_number, entry_at, exit_at').order('entry_at', { ascending: false }).limit(250),
    supabase.from('security_incident_reports').select('incident_id, category, title, description, location, related_person, incident_at, status, resolution_notes, created_at').order('created_at', { ascending: false }),
    supabase.from('visitor_register').select('visitor_id', { count: 'exact', head: true }).is('exit_at', null),
  ])
  if (visitorError || incidentError || insideError) throw new Error('Could not load security records.')
  const visitorRows = visitors ?? []
  const incidentRows = incidents ?? []
  const inside = insideCount ?? 0

  return (
    <DashboardShell>
      <div className="mx-auto max-w-5xl space-y-7">
        <header><h1 className="text-2xl font-semibold tracking-tight">Security Records</h1><p className="mt-1 text-sm text-muted-foreground">Review visitor activity and incidents recorded by Security staff.</p></header>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Visitors currently inside</p><p className="mt-1 text-2xl font-semibold">{inside}</p></div>
          <div className="rounded-2xl border border-border/70 bg-card p-4"><p className="text-sm text-muted-foreground">Visitor records shown</p><p className="mt-1 text-2xl font-semibold">{visitorRows.length}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Incident reports</p><p className="mt-1 text-2xl font-semibold">{incidentRows.length}</p></div>
        </div>

        <section className="space-y-3"><div><h2 className="text-lg font-semibold">Visitor register</h2><p className="text-sm text-muted-foreground">Latest 250 entries. The physical visitor signature register remains separate.</p></div>
          {visitorRows.length === 0 ? <div className="rounded-xl border border-dashed p-7 text-center text-sm text-muted-foreground">No visitor entries have been recorded.</div> : <div className="overflow-x-auto rounded-2xl border border-border/70 bg-card"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-muted/60 text-xs uppercase text-muted-foreground"><tr><th className="p-3">Visitor</th><th className="p-3">Purpose</th><th className="p-3">Visiting student</th><th className="p-3">Entry</th><th className="p-3">Exit</th><th className="p-3">Status</th></tr></thead><tbody className="divide-y divide-border/70">{visitorRows.map((row) => <tr key={row.visitor_id} className="transition-colors even:bg-muted/15 hover:bg-secondary/30"><td className="p-3">{row.visitor_name}<p className="text-xs text-muted-foreground">{row.visitor_phone || 'No phone'}</p></td><td className="p-3">{row.purpose}</td><td className="p-3">{row.visiting_student_name}<p className="text-xs text-muted-foreground">{row.visiting_student_university_id || ''}{row.room_number ? ` · Room ${row.room_number}` : ''}</p></td><td className="p-3">{dateTime(row.entry_at)}</td><td className="p-3">{row.exit_at ? dateTime(row.exit_at) : '—'}</td><td className="p-3">{row.exit_at ? 'Exited' : 'Inside'}</td></tr>)}</tbody></table></div>}
        </section>

        <section className="space-y-3"><div><h2 className="text-lg font-semibold">Incident reports</h2><p className="text-sm text-muted-foreground">Review reports and update their status. Reports are retained for history.</p></div>
          {incidentRows.length === 0 ? <div className="rounded-xl border border-dashed p-7 text-center text-sm text-muted-foreground">No incident reports yet.</div> : incidentRows.map((row) => <article key={row.incident_id} className="space-y-3 rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold">#{row.incident_id} · {row.title}</h3><p className="text-xs text-muted-foreground">{row.category} · {row.location || 'Location not specified'} · {dateTime(row.incident_at)}</p></div><span className="rounded-full bg-muted px-3 py-1 text-xs">{row.status}</span></div><p className="whitespace-pre-wrap text-sm">{row.description}</p>{row.related_person && <p className="text-sm text-muted-foreground">Related person: {row.related_person}</p>}{row.resolution_notes && <p className="text-sm text-muted-foreground">Warden note: {row.resolution_notes}</p>}<form action={updateIncidentStatus} className="grid gap-2 border-t border-border/70 pt-4 sm:grid-cols-[180px_1fr_auto]"><input type="hidden" name="incident_id" value={row.incident_id} /><select name="status" defaultValue={row.status} className="h-10 rounded-lg border bg-background px-3 text-sm"><option>Submitted</option><option>Under Review</option><option>Resolved</option></select><input name="resolution_notes" defaultValue={row.resolution_notes ?? ''} maxLength={2000} placeholder="Warden review / resolution note (optional)" className="h-10 rounded-lg border bg-background px-3 text-sm" /><button className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Save review</button></form></article>)}
        </section>
      </div>
    </DashboardShell>
  )
}
