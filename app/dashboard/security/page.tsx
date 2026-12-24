import type { Metadata } from 'next'
import { AlertTriangle, CheckCircle2, Clock3, ShieldCheck, Users, UserRound, MapPin, CalendarClock } from 'lucide-react'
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
  const openIncidents = incidentRows.filter((row) => row.status !== 'Resolved').length
  const resolvedIncidents = incidentRows.length - openIncidents

  return (
    <DashboardShell>
      <div className="mx-auto max-w-6xl space-y-7">
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#173B5E] via-[#245B86] to-[#397EAA] px-6 py-7 text-white shadow-sm sm:px-8 sm:py-8">
          <div className="absolute -right-10 -top-16 size-64 rounded-full border-[32px] border-white/5" />
          <div className="relative flex items-start gap-4">
            <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 sm:flex"><ShieldCheck className="size-6" /></span>
            <div><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-50"><ShieldCheck className="size-3.5" /> Warden workspace</div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Security Records</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-50/90">Monitor visitor entry and exit records, review reported incidents and keep a clear record of security follow-ups.</p>
            </div>
          </div>
        </header>

        <section aria-label="Security overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Visitors inside', value: inside, note: 'Currently checked in', icon: Users, tone: 'bg-blue-50 text-blue-700' },
            { label: 'Visitor records', value: visitorRows.length, note: 'Latest 250 entries shown', icon: UserRound, tone: 'bg-slate-100 text-slate-700' },
            { label: 'Open incidents', value: openIncidents, note: 'Submitted or under review', icon: AlertTriangle, tone: 'bg-amber-50 text-amber-700' },
            { label: 'Resolved incidents', value: resolvedIncidents, note: 'Kept for record history', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
          ].map(({ label, value, note, icon: Icon, tone }) => (
            <a key={label} href={label.includes('incident') ? '#incident-reports' : '#visitor-register'} className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-blue-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]">
              <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p></div><span className={`flex size-11 items-center justify-center rounded-xl ${tone}`}><Icon className="size-5" /></span></div>
              <p className="mt-3 text-xs text-slate-500">{note}</p>
              <p className="mt-2 text-xs font-medium text-[#245B86]">View records ↗</p>
            </a>
          ))}
        </section>

        <section id="visitor-register" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div><h2 className="text-xl font-bold tracking-tight text-slate-900">Visitor register</h2><p className="mt-1 text-sm text-slate-500">Latest 250 digital entries, including check-in and check-out times.</p></div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#245B86]">{visitorRows.length} records</span>
          </div>
          {visitorRows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center"><Users className="mx-auto size-8 text-slate-400" /><h3 className="mt-3 font-semibold text-slate-900">No visitor entries yet</h3><p className="mt-1 text-sm text-slate-500">Visitor records added by Security staff will appear here.</p></div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Visitor</th><th className="px-4 py-3">Purpose</th><th className="px-4 py-3">Visiting student</th><th className="px-4 py-3">Entry time</th><th className="px-4 py-3">Exit time</th><th className="px-4 py-3">Status</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {visitorRows.map((row) => <tr key={row.visitor_id} className="transition-colors hover:bg-blue-50/40">
                    <td className="px-4 py-4"><div className="font-semibold text-slate-900">{row.visitor_name}</div><p className="mt-1 text-xs text-slate-500">{row.visitor_phone || 'No phone provided'}</p></td>
                    <td className="px-4 py-4 text-slate-600">{row.purpose}</td>
                    <td className="px-4 py-4"><div className="font-medium text-slate-800">{row.visiting_student_name}</div><p className="mt-1 text-xs text-slate-500">{row.visiting_student_university_id || '—'}{row.room_number ? ` · Room ${row.room_number}` : ''}</p></td>
                    <td className="px-4 py-4 whitespace-nowrap text-slate-600"><CalendarClock className="mr-1.5 inline size-3.5 text-slate-400" />{dateTime(row.entry_at)}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">{row.exit_at ? dateTime(row.exit_at) : '—'}</td>
                    <td className="px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${row.exit_at ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'}`}>{row.exit_at ? 'Exited' : 'Inside'}</span></td>
                  </tr>)}
                </tbody>
              </table></div>
              <p className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-500">The physical visitor signature register remains separate from this digital record.</p>
            </div>
          )}
        </section>

        <section id="incident-reports" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-xl font-bold tracking-tight text-slate-900">Incident reports</h2><p className="mt-1 text-sm text-slate-500">Review security reports and record the Warden’s follow-up.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{incidentRows.length} reports</span></div>
          {incidentRows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center"><ShieldCheck className="mx-auto size-8 text-slate-400" /><h3 className="mt-3 font-semibold text-slate-900">No incident reports yet</h3><p className="mt-1 text-sm text-slate-500">Reports submitted by Security staff will appear here for review.</p></div>
          ) : (
            <div className="space-y-3">
              {incidentRows.map((row) => <article key={row.incident_id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-slate-900">#{row.incident_id} · {row.title}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${row.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700' : row.status === 'Under Review' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>{row.status}</span></div>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500"><span>{row.category}</span><span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{row.location || 'Location not specified'}</span><span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" />{dateTime(row.incident_at)}</span></div>
                    </div>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{row.description}</p>
                  {row.related_person && <p className="mt-3 text-xs text-slate-500">Related person: <span className="font-medium text-slate-700">{row.related_person}</span></p>}
                  {row.resolution_notes && <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 p-3"><p className="text-[11px] font-semibold uppercase tracking-wide text-[#245B86]">Warden review note</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{row.resolution_notes}</p></div>}
                </div>
                <form action={updateIncidentStatus} className="grid gap-3 border-t border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-[180px_1fr_auto] sm:items-end sm:px-6">
                  <input type="hidden" name="incident_id" value={row.incident_id} />
                  <label className="space-y-1.5"><span className="text-xs font-semibold text-slate-600">Report status</span><select name="status" defaultValue={row.status} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#397EAA] focus:ring-4 focus:ring-blue-100"><option>Submitted</option><option>Under Review</option><option>Resolved</option></select></label>
                  <label className="space-y-1.5"><span className="text-xs font-semibold text-slate-600">Warden note</span><input name="resolution_notes" defaultValue={row.resolution_notes ?? ''} maxLength={2000} placeholder="Add a review or resolution note (optional)" className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#397EAA] focus:ring-4 focus:ring-blue-100" /></label>
                  <button className="h-10 rounded-xl bg-[#245B86] px-4 text-sm font-semibold text-white transition hover:bg-[#173B5E]">Save review</button>
                </form>
              </article>)}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}
