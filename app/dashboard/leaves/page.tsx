import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { reviewLeaveRequest } from './actions'

export const dynamic = 'force-dynamic'

function dateLabel(value: string) {
  return new Date(value).toLocaleString('en-BD', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' })
}

export default async function LeaveManagementPage() {
  await requireRole('admin')
  const supabase = await createClient()
  const { data: requests, error } = await supabase.from('leave_requests')
    .select('*, students(full_name, university_id, room_id)')
    .order('submitted_at', { ascending: false })
  if (error) throw new Error('Could not load leave requests.')
  const ids = (requests ?? []).map((item) => item.leave_request_id)
  const { data: feedback } = ids.length ? await supabase.from('leave_request_feedback').select('*').in('leave_request_id', ids).order('created_at') : { data: [] }
  const events = feedback ?? []
  const pending = (requests ?? []).filter((r) => ['Pending','Resubmitted'].includes(r.status)).length
  const needsCorrection = (requests ?? []).filter((r) => r.status === 'Needs Correction').length
  const currentlyOut = (requests ?? []).filter((r) => r.status === 'Approved' && r.exited_at && !r.returned_at).length
  const overdue = (requests ?? []).filter((r) => r.status === 'Approved' && r.exited_at && !r.returned_at && new Date(r.expected_return_at).getTime() < Date.now()).length

  return <DashboardShell><div className="space-y-6">
    <header><h1 className="text-2xl font-semibold">Leave & Outpass Management</h1><p className="mt-1 text-sm text-muted-foreground">Review student requests, request missing information and monitor returns.</p></header>
    <div className="grid gap-3 sm:grid-cols-4"><div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Awaiting review</p><p className="text-2xl font-semibold">{pending}</p></div><div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Needs correction</p><p className="text-2xl font-semibold">{needsCorrection}</p></div><div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Currently out</p><p className="text-2xl font-semibold">{currentlyOut}</p></div><div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Overdue return</p><p className="text-2xl font-semibold">{overdue}</p></div></div>
    <section className="space-y-4"><h2 className="text-lg font-semibold">All leave requests</h2>
      {(requests ?? []).length === 0 ? <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No leave requests have been submitted.</div> : (requests ?? []).map((item) => {
        const student = Array.isArray(item.students) ? item.students[0] : item.students
        const history = events.filter((event) => event.leave_request_id === item.leave_request_id)
        const overdueNow = item.status === 'Approved' && item.exited_at && !item.returned_at && new Date(item.expected_return_at).getTime() < Date.now()
        return <article key={item.leave_request_id} className="space-y-4 rounded-xl border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{student?.full_name ?? 'Unknown student'} · {student?.university_id ?? 'No ID'}</h3><p className="text-sm text-muted-foreground">Request #{item.leave_request_id} · Room ID {student?.room_id ?? 'Not assigned'}</p></div><span className="rounded-full bg-muted px-3 py-1 text-xs">{overdueNow ? 'Overdue return' : item.status}</span></div>
          <div className="grid gap-2 text-sm sm:grid-cols-2"><p><span className="text-muted-foreground">Destination:</span> {item.destination}</p><p><span className="text-muted-foreground">Reason:</span> {item.reason}</p><p><span className="text-muted-foreground">Departure:</span> {dateLabel(item.departure_at)}</p><p><span className="text-muted-foreground">Expected return:</span> {dateLabel(item.expected_return_at)}</p>{item.exited_at && <p><span className="text-muted-foreground">Actual exit:</span> {dateLabel(item.exited_at)}</p>}{item.returned_at && <p><span className="text-muted-foreground">Actual return:</span> {dateLabel(item.returned_at)}</p>}</div>
          {history.length > 0 && <div className="space-y-2 border-t pt-3"><p className="text-sm font-medium">Feedback history</p>{history.map((event) => <div key={event.feedback_id} className="rounded-lg bg-muted/50 p-3 text-sm"><p className="font-medium">{event.event_type.replaceAll('_',' ')}</p><p>{event.message}</p><p className="text-xs text-muted-foreground">{dateLabel(event.created_at)}</p></div>)}</div>}
          {['Pending','Resubmitted'].includes(item.status) && <form action={reviewLeaveRequest} className="grid gap-3 border-t pt-4"><input type="hidden" name="leave_request_id" value={item.leave_request_id}/><label className="grid gap-1 text-sm">Feedback (required for rejection or correction)<textarea name="message" maxLength={1000} rows={2} className="rounded-lg border bg-background p-3" placeholder="Explain what is missing or why this request is rejected. Optional for approval."/></label><div className="flex flex-wrap gap-2"><button name="decision" value="Approved" className="h-9 rounded-lg bg-primary px-3 text-sm text-primary-foreground">Approve</button><button name="decision" value="Needs Correction" className="h-9 rounded-lg border px-3 text-sm">Request correction</button><button name="decision" value="Rejected" className="h-9 rounded-lg border border-destructive/40 px-3 text-sm text-destructive">Reject</button></div></form>}
        </article>
      })}
    </section>
  </div></DashboardShell>
}
