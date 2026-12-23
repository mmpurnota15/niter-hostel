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
      <article key={complaint.complaint_id} className="space-y-4 rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-semibold">Complaint #{complaint.complaint_id}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {student?.full_name ?? 'Unknown student'}{student?.university_id ? ` · ${student.university_id}` : ''}
            </p>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{complaint.status ?? 'Pending'}</span>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-6">{complaint.issue_description}</p>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t pt-4">
          <p className="text-xs text-muted-foreground">
            Filed {complaint.date_filed ? new Date(complaint.date_filed).toLocaleString('en-BD') : '—'}
            {' · '}Assigned: {assigned ? `${assigned.staff_name} (${assigned.sector ?? assigned.role})` : 'Not assigned'}
          </p>
          {complaint.status?.toLowerCase() !== 'resolved' ? (
            <form action={assignComplaint} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="complaint_id" value={complaint.complaint_id} />
              <select name="staff_id" required defaultValue={complaint.assigned_staff_id?.toString() ?? ''} className="h-10 min-w-52 rounded-lg border border-input bg-background px-3 text-sm">
                <option value="" disabled>Assign staff member</option>
                {members.map((member) => <option key={member.staff_id} value={member.staff_id}>{member.staff_name} · {member.sector ?? member.role}</option>)}
              </select>
              <button disabled={members.length === 0} className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">Save assignment</button>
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
        <header className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Resident support · Warden workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Complaint Management</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Manage active issues and keep resolved complaints as a permanent history.</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Total complaints</p><p className="mt-1 text-2xl font-semibold">{rows.length}</p></div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Active complaints</p><p className="mt-2 text-2xl font-semibold tabular-nums">{activeRows.length}</p></div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">Resolved · history</p><p className="mt-2 text-2xl font-semibold tabular-nums">{resolvedRows.length}</p></div>
        </div>

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Active Complaints</h2>
            <p className="text-sm text-muted-foreground">Pending and in-progress issues that still need attention.</p>
          </div>
          {activeRows.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No active complaints. New student complaints will appear here.</div>
          ) : (
            <div className="space-y-4">{activeRows.map((complaint) => <ComplaintCard key={complaint.complaint_id} complaint={complaint} />)}</div>
          )}
        </section>

        <ResolvedComplaintsToggle count={resolvedRows.length}>
          <div className="space-y-4">
          {resolvedRows.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No resolved complaints yet.</div>
          ) : (
            <div className="space-y-4">{resolvedRows.map((complaint) => <ComplaintCard key={complaint.complaint_id} complaint={complaint} />)}</div>
          )}
          </div>
        </ResolvedComplaintsToggle>
      </div>
    </DashboardShell>
  )
}
