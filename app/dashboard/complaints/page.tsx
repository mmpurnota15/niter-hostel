import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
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

  return (
    <DashboardShell>
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">Complaint Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Review student complaints and assign each issue to the appropriate staff member.</p>
        </header>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Total complaints</p><p className="mt-1 text-2xl font-semibold">{rows.length}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Pending</p><p className="mt-1 text-2xl font-semibold">{rows.filter((c) => c.status?.toLowerCase() === 'pending').length}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Resolved</p><p className="mt-1 text-2xl font-semibold">{rows.filter((c) => c.status?.toLowerCase() === 'resolved').length}</p></div>
        </div>
        {rows.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">No complaints have been submitted yet.</div>
        ) : (
          <div className="space-y-4">
            {rows.map((complaint) => {
              const student = Array.isArray(complaint.students) ? complaint.students[0] : complaint.students
              const assigned = members.find((m) => m.staff_id === complaint.assigned_staff_id)
              return (
                <article key={complaint.complaint_id} className="space-y-4 rounded-xl border bg-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="font-semibold">Complaint #{complaint.complaint_id}</p><p className="mt-1 text-sm text-muted-foreground">{student?.full_name ?? 'Unknown student'}{student?.university_id ? ` · ${student.university_id}` : ''}</p></div>
                    <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{complaint.status ?? 'Pending'}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-6">{complaint.issue_description}</p>
                  <div className="flex flex-wrap items-end justify-between gap-4 border-t pt-4">
                    <p className="text-xs text-muted-foreground">Filed {complaint.date_filed ? new Date(complaint.date_filed).toLocaleString('en-BD') : '—'} · Assigned: {assigned ? `${assigned.staff_name} (${assigned.sector ?? assigned.role})` : 'Not assigned'}</p>
                    <form action={assignComplaint} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="complaint_id" value={complaint.complaint_id} />
                      <select name="staff_id" required defaultValue={complaint.assigned_staff_id?.toString() ?? ''} className="h-10 min-w-52 rounded-lg border border-input bg-background px-3 text-sm">
                        <option value="" disabled>Assign staff member</option>
                        {members.map((member) => <option key={member.staff_id} value={member.staff_id}>{member.staff_name} · {member.sector ?? member.role}</option>)}
                      </select>
                      <button disabled={members.length === 0} className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">Save assignment</button>
                    </form>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  )
}
