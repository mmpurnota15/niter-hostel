import Link from 'next/link'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { LeaveRequestForm } from '@/components/student/leave-request-form'
import { resubmitLeaveRequest } from './actions'

export const dynamic = 'force-dynamic'

function dateLabel(value: string) {
  return new Date(value).toLocaleString('en-BD', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' })
}

function dateTimeLocal(value: string) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value)).replace(' ', 'T')
}

export default async function StudentLeavePage({ searchParams }: { searchParams: Promise<{ submitted?: string; resubmitted?: string }> }) {
  const user = await requireRole('student')
  const params = await searchParams
  const supabase = await createClient()
  const { data: role } = await supabase.from('user_roles').select('university_id').eq('user_id', user.id).maybeSingle()
  const { data: student } = role?.university_id ? await supabase.from('students').select('student_id').eq('university_id', role.university_id).maybeSingle() : { data: null }
  if (!student) throw new Error('Student profile not found.')
  const { data: requests, error } = await supabase.from('leave_requests').select('*').eq('student_id', student.student_id).order('submitted_at', { ascending: false })
  if (error) throw new Error('Could not load leave requests.')
  const ids = (requests ?? []).map((item) => item.leave_request_id)
  const { data: feedback } = ids.length ? await supabase.from('leave_request_feedback').select('*').in('leave_request_id', ids).order('created_at') : { data: [] }
  const feedbackRows = feedback ?? []

  return (
    <main className="min-h-dvh bg-background px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex items-center justify-between gap-3"><div><p className="text-sm text-muted-foreground">Student Portal</p><h1 className="text-2xl font-semibold">Leave & Outpass</h1></div><Link href="/student-portal" className="text-sm underline">Back to portal</Link></header>
        {params.submitted && <p className="rounded-lg border p-3 text-sm">Your leave request was submitted for Warden review.</p>}
        {params.resubmitted && <p className="rounded-lg border p-3 text-sm">Your corrected request has been resubmitted.</p>}
        <LeaveRequestForm />
        <section className="space-y-4"><div><h2 className="text-lg font-semibold">My requests</h2><p className="text-sm text-muted-foreground">Review status and Warden feedback here.</p></div>
          {(requests ?? []).length === 0 ? <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">You haven't submitted a leave request yet.</div> : (requests ?? []).map((item) => {
            const events = feedbackRows.filter((event) => event.leave_request_id === item.leave_request_id)
            return <article key={item.leave_request_id} className="space-y-3 rounded-xl border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Request #{item.leave_request_id} · {item.destination}</h3><span className="rounded-full bg-muted px-3 py-1 text-xs">{item.status}</span></div>
              <p className="text-sm text-muted-foreground">{dateLabel(item.departure_at)} → {dateLabel(item.expected_return_at)}</p><p className="text-sm">{item.reason}</p>
              {events.length > 0 && <div className="space-y-2 border-t pt-3"><p className="text-sm font-medium">Feedback & history</p>{events.map((event) => <div key={event.feedback_id} className="rounded-lg bg-muted/50 p-3 text-sm"><p className="font-medium">{event.event_type.replaceAll('_', ' ')}</p><p className="mt-1">{event.message}</p><p className="mt-1 text-xs text-muted-foreground">{dateLabel(event.created_at)}</p></div>)}</div>}
              {item.status === 'Needs Correction' && <form action={resubmitLeaveRequest} className="grid gap-3 border-t pt-3 sm:grid-cols-2"><input type="hidden" name="leave_request_id" value={item.leave_request_id}/><p className="sm:col-span-2 text-sm font-medium">Update the details requested by the Warden</p><label className="grid gap-1 text-sm">Destination<input name="destination" required defaultValue={item.destination} className="h-10 rounded-lg border bg-background px-3"/></label><label className="grid gap-1 text-sm">Reason<input name="reason" required defaultValue={item.reason} className="h-10 rounded-lg border bg-background px-3"/></label><label className="grid gap-1 text-sm">Departure<input name="departure_at" type="datetime-local" required defaultValue={dateTimeLocal(item.departure_at)} className="h-10 rounded-lg border bg-background px-3"/></label><label className="grid gap-1 text-sm">Expected return<input name="expected_return_at" type="datetime-local" required defaultValue={dateTimeLocal(item.expected_return_at)} className="h-10 rounded-lg border bg-background px-3"/></label><button className="h-10 rounded-lg bg-primary px-4 text-sm text-primary-foreground sm:col-span-2">Resubmit corrected request</button></form>}
              {item.exited_at && <p className="text-xs text-muted-foreground">Exit recorded: {dateLabel(item.exited_at)}{item.returned_at ? ` · Returned: ${dateLabel(item.returned_at)}` : ''}</p>}
            </article>
          })}
        </section>
      </div>
    </main>
  )
}
