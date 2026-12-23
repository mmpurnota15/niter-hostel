import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AnnouncementList } from '@/components/student/announcement-list'
import { SignOutButton } from '@/components/auth/sign-out-button'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { addVisitor, markVisitorExit, submitIncidentReport } from './actions'
import { IncidentSubmitButton } from './incident-submit-button'
import { VisitorSubmitButton } from './visitor-submit-button'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Security Portal | NITER Girls Hostel' }

function dateTime(value: string) {
  return new Date(value).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })
}

export default async function SecurityPortalPage() {
  const user = await requireRole('staff')
  const supabase = await createClient()
  const { data: roleRecord } = await supabase.from('user_roles').select('university_id').eq('user_id', user.id).maybeSingle()
  const { data: member } = roleRecord?.university_id
    ? await supabase.from('staff').select('staff_name, staff_code, role, sector').eq('staff_code', roleRecord.university_id).maybeSingle()
    : { data: null }
  if (member?.sector !== 'Security') redirect('/staff-portal')

  const [{ data: visitors, error: visitorError }, { data: incidents, error: incidentError }, { data: announcements, error: noticeError }, { count: openVisitorCount, error: openVisitorError }] = await Promise.all([
    supabase.from('visitor_register').select('visitor_id, visitor_name, visitor_phone, purpose, visiting_student_name, visiting_student_university_id, room_number, notes, entry_at, exit_at').order('entry_at', { ascending: false }).limit(100),
    supabase.from('security_incident_reports').select('incident_id, category, title, description, location, related_person, incident_at, status, created_at').order('created_at', { ascending: false }).limit(50),
    supabase.from('announcements').select('announcement_id, title, content, created_at, expires_at').eq('is_published', true).or(`expires_at.is.null,expires_at.gte.${new Date().toISOString()}`).order('created_at', { ascending: false }),
    supabase.from('visitor_register').select('visitor_id', { count: 'exact', head: true }).is('exit_at', null),
  ])
  if (visitorError || incidentError || noticeError || openVisitorError) throw new Error('Could not load Security Portal records.')
  const visitorRows = visitors ?? []
  const incidentRows = incidents ?? []
  const openVisitors = openVisitorCount ?? 0

  return (
    <main className="min-h-dvh bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-7">
        <header className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
          <div><p className="text-sm text-muted-foreground">NITER Girls Hostel · Security Portal</p><h1 className="mt-1 text-2xl font-semibold">{member.staff_name}</h1><p className="text-sm text-muted-foreground">{member.role} · {member.staff_code}</p></div>
          <div className="flex flex-wrap items-center gap-2"><Link href="/account-settings" className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-secondary">Account settings</Link><Link href="/staff-portal" className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-secondary">Staff home</Link><SignOutButton /></div>
        </header>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/70 to-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Visitors currently inside</p><p className="mt-1 text-2xl font-semibold">{openVisitors}</p></div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Recent visitor records</p><p className="mt-1 text-2xl font-semibold">{visitorRows.length}</p></div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Incident reports</p><p className="mt-1 text-2xl font-semibold">{incidentRows.length}</p></div>
        </div>

        <section className="space-y-4 rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
          <div><h2 className="text-lg font-semibold">New visitor entry</h2><p className="text-sm text-muted-foreground">Entry time is recorded automatically. Keep the visitor's signature in the physical register.</p></div>
          <form action={addVisitor} className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">Visitor name *<input name="visitor_name" required minLength={2} maxLength={120} className="h-10 rounded-lg border bg-background px-3" /></label>
            <label className="grid gap-1 text-sm">Visitor phone (optional)<input name="visitor_phone" maxLength={30} className="h-10 rounded-lg border bg-background px-3" /></label>
            <label className="grid gap-1 text-sm">Visiting student name *<input name="visiting_student_name" required minLength={2} maxLength={120} className="h-10 rounded-lg border bg-background px-3" /></label>
            <label className="grid gap-1 text-sm">Student University ID (optional)<input name="visiting_student_university_id" maxLength={40} className="h-10 rounded-lg border bg-background px-3" /></label>
            <label className="grid gap-1 text-sm">Room number (optional)<input name="room_number" maxLength={30} className="h-10 rounded-lg border bg-background px-3" /></label>
            <label className="grid gap-1 text-sm">Purpose of visit *<input name="purpose" required minLength={3} maxLength={250} className="h-10 rounded-lg border bg-background px-3" /></label>
            <label className="grid gap-1 text-sm sm:col-span-2">Notes (optional)<textarea name="notes" rows={2} maxLength={1000} className="rounded-lg border bg-background px-3 py-2" /></label>
            <div className="sm:col-span-2"><VisitorSubmitButton /></div>
          </form>
        </section>

        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold">Visitor register</h2><p className="text-sm text-muted-foreground">Latest 100 records. Use Mark Exit when a visitor leaves.</p></div>
          {visitorRows.length === 0 ? <div className="rounded-xl border border-dashed p-7 text-center text-sm text-muted-foreground">No visitor records yet.</div> : visitorRows.map((row) => (
            <article key={row.visitor_id} className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold">{row.visitor_name}</h3><p className="text-sm text-muted-foreground">{row.visitor_phone || 'No phone recorded'} · {row.purpose}</p></div><span className="rounded-full bg-muted px-3 py-1 text-xs">{row.exit_at ? 'Exited' : 'Currently inside'}</span></div>
              <p className="text-sm">Visiting: {row.visiting_student_name}{row.visiting_student_university_id ? ` · ${row.visiting_student_university_id}` : ''}{row.room_number ? ` · Room ${row.room_number}` : ''}</p>
              <p className="text-xs text-muted-foreground">Entry: {dateTime(row.entry_at)}{row.exit_at ? ` · Exit: ${dateTime(row.exit_at)}` : ''}</p>
              {row.notes && <p className="text-sm text-muted-foreground">{row.notes}</p>}
              {!row.exit_at && <form action={markVisitorExit}><input type="hidden" name="visitor_id" value={row.visitor_id} /><button className="h-9 rounded-lg border px-3 text-sm">Mark Exit · Record current time</button></form>}
            </article>
          ))}
        </section>

        <section className="space-y-4 rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
          <div><h2 className="text-lg font-semibold">Submit incident report</h2><p className="text-sm text-muted-foreground">The Warden can review and update the report status.</p></div>
          <form action={submitIncidentReport} className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">Category *<select name="category" required className="h-10 rounded-lg border bg-background px-3"><option value="">Select category</option>{['Suspicious Activity','Dispute or Disturbance','Property Damage','Safety Concern','Other'].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="grid gap-1 text-sm">Incident location<input name="location" maxLength={150} className="h-10 rounded-lg border bg-background px-3" /></label>
            <label className="grid gap-1 text-sm sm:col-span-2">Report title *<input name="title" required minLength={3} maxLength={150} className="h-10 rounded-lg border bg-background px-3" /></label>
            <label className="grid gap-1 text-sm sm:col-span-2">Description *<textarea name="description" required minLength={10} maxLength={5000} rows={4} className="rounded-lg border bg-background px-3 py-2" /></label>
            <label className="grid gap-1 text-sm sm:col-span-2">Related person (optional)<input name="related_person" maxLength={120} className="h-10 rounded-lg border bg-background px-3" /></label>
            <div className="sm:col-span-2"><IncidentSubmitButton /></div>
          </form>
        </section>

        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold">Incident report history</h2><p className="text-sm text-muted-foreground">Reports are visible to Security staff and the Warden.</p></div>
          {incidentRows.length === 0 ? <div className="rounded-xl border border-dashed p-7 text-center text-sm text-muted-foreground">No incidents reported.</div> : incidentRows.map((row) => <article key={row.incident_id} className="space-y-2 rounded-2xl border bg-card p-4 shadow-sm"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">#{row.incident_id} · {row.title}</h3><span className="rounded-full bg-muted px-3 py-1 text-xs">{row.status}</span></div><p className="text-xs text-muted-foreground">{row.category} · {row.location || 'Location not specified'} · {dateTime(row.incident_at)}</p><p className="whitespace-pre-wrap text-sm">{row.description}</p>{row.related_person && <p className="text-sm text-muted-foreground">Related person: {row.related_person}</p>}</article>)}
        </section>

        <section className="space-y-3"><h2 className="text-lg font-semibold">Hostel notices</h2><AnnouncementList announcements={announcements ?? []} /></section>
      </div>
    </main>
  )
}
