import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { ResolvedComplaintsToggle } from '@/components/dashboard/resolved-complaints-toggle'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { assignComplaint } from './actions'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Complaints | NITER Girls Hostel' }

export default async function ComplaintsPage() {
  await requireRole('admin')
  const supabase = await createClient()
  const [{ data: complaints, error }, { data: staff, error: staffError }] = await Promise.all([
    supabase.from('complaints')
      .select('complaint_id, issue_description, status, date_filed, assigned_staff_id, students(full_name, university_id)')
      .order('date_filed', { ascending: false }),
    supabase.from('staff').select('staff_id, staff_name, staff_code, sector, role').order('staff_name'),
  ])
  if (error || staffError) {
    console.error('Complaints page query failed:', error?.message ?? staffError?.message)
    throw new Error('Could not load complaint records.')
  }

  const rows = complaints ?? []
  const members = staff ?? []
  const resolvedRows = rows.filter((complaint) => complaint.status?.toLowerCase() === 'resolved')
  const activeRows = rows.filter((complaint) => complaint.status?.toLowerCase() !== 'resolved')

  function ComplaintCard({ complaint }: { complaint: (typeof rows)[number] }) {
    const student = Array.isArray(complaint.students) ? complaint.students[0] : complaint.students
    const assigned = members.find((member) => member.staff_id === complaint.assigned_staff_id)

    return (
      <article key={complaint.complaint_id} className="space-y-4 rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-[0_6px_22px_rgba(23,59,94,.045)] transition-shadow hover:shadow-[0_12px_28px_rgba(23,59,94,.08)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-[#183650]">Complaint #{complaint.complaint_id}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {student?.full_name ?? 'Unknown student'}{student?.university_id ? ` · ${student.university_id}` : ''}
            </p>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${complaint.status?.toLowerCase() === "resolved" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : complaint.status?.toLowerCase() === "in progress" ? "border-blue-200 bg-blue-50 text-blue-700" : "border-amber-200 bg-amber-50 text-amber-700"}`}>{complaint.status ?? 'Pending'}</span>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-6">{complaint.issue_description}</p>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#e8eef4] pt-4">
          <p className="text-xs text-muted-foreground">
            Filed {complaint.date_filed ? new Date(complaint.date_filed).toLocaleString('en-BD') : '—'}
            {' · '}Assigned: {assigned ? `${assigned.staff_name} (${assigned.sector ?? assigned.role})` : 'Not assigned'}
          </p>
          {complaint.status?.toLowerCase() !== 'resolved' ? (
            <form action={assignComplaint} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="complaint_id" value={complaint.complaint_id} />
              <select name="staff_id" required defaultValue={complaint.assigned_staff_id?.toString() ?? ''} className="h-10 min-w-52 rounded-xl border border-[#d6e2ec] bg-white px-3 text-sm text-[#29465f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8eb2cf]">
                <option value="" disabled>Assign staff member</option>
                {members.map((member) => <option key={member.staff_id} value={member.staff_id}>{member.staff_name} · {member.sector ?? member.role}</option>)}
              </select>
              <button disabled={members.length === 0} className="h-10 rounded-xl bg-[#245B86] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#173B5E] disabled:opacity-50">{complaint.assigned_staff_id ? "Update" : "Assign"}</button>
            </form>
          ) : (
            <span className="text-xs font-medium text-muted-foreground">Kept in complaint history</span>
          )}
        </div>
      </article>
    )
  }

  return (
    <DashboardShell>
      <div className="space-y-8">
        <header className="overflow-hidden rounded-2xl border border-[#d8e5f0] bg-gradient-to-br from-[#edf5fc] via-white to-[#f5f9fd] p-5 shadow-sm sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52718d]">Resident support · Warden workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#173b5e] sm:text-3xl">Complaint Management</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#61778b]">Manage active issues and keep resolved complaints as a permanent history.</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-3">
          <a href="#active-complaints" className="block rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#9bbbd5] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]"><p className="text-sm text-[#60788e]">Total complaints</p><p className="mt-1 text-2xl font-semibold">{rows.length}</p><p className="mt-2 text-xs text-[#60788e]">View complaint records ↗</p></a>
          <a href="#active-complaints" className="block rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#9bbbd5] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]"><p className="text-sm text-[#60788e]">Active complaints</p><p className="mt-2 text-2xl font-semibold tabular-nums">{activeRows.length}</p><p className="mt-2 text-xs text-[#60788e]">Review open issues ↗</p></a>
          <a href="#resolved-complaints" className="block rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><p className="text-sm text-[#60788e]">Resolved · history</p><p className="mt-2 text-2xl font-semibold tabular-nums">{resolvedRows.length}</p><p className="mt-2 text-xs text-muted-foreground">Open resolved history ↗</p></a>
        </div>

        <section id="active-complaints" className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-[#183650]">Active Complaints</h2>
            <p className="text-sm text-muted-foreground">Pending and in-progress issues that still need attention.</p>
          </div>
          {activeRows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cbd9e5] bg-white/70 p-10 text-center text-sm text-muted-foreground">No active complaints. New student complaints will appear here.</div>
          ) : (
            <div className="space-y-4">{activeRows.map((complaint) => <ComplaintCard key={complaint.complaint_id} complaint={complaint} />)}</div>
          )}
        </section>

        <div id="resolved-complaints"><ResolvedComplaintsToggle count={resolvedRows.length}>
          <div className="space-y-4">
          {resolvedRows.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No resolved complaints yet.</div>
          ) : (
            <div className="space-y-4">{resolvedRows.map((complaint) => <ComplaintCard key={complaint.complaint_id} complaint={complaint} />)}</div>
          )}
          </div>
        </ResolvedComplaintsToggle></div>
      </div>
    </DashboardShell>
  )
}
