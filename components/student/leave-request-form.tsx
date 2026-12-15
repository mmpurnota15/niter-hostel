import { submitLeaveRequest } from '@/app/student-portal/leave/actions'

export function LeaveRequestForm() {
  return (
    <form action={submitLeaveRequest} className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2">
      <div className="sm:col-span-2"><h2 className="font-semibold">New leave / outpass request</h2><p className="text-sm text-muted-foreground">Submit your destination, reason and expected return time.</p></div>
      <label className="grid gap-1 text-sm">Destination<input name="destination" required minLength={2} maxLength={200} placeholder="Where are you going?" className="h-10 rounded-lg border bg-background px-3" /></label>
      <label className="grid gap-1 text-sm">Reason<input name="reason" required minLength={5} maxLength={1000} placeholder="Reason for leaving" className="h-10 rounded-lg border bg-background px-3" /></label>
      <label className="grid gap-1 text-sm">Departure date & time<input name="departure_at" type="datetime-local" required className="h-10 rounded-lg border bg-background px-3" /></label>
      <label className="grid gap-1 text-sm">Expected return date & time<input name="expected_return_at" type="datetime-local" required className="h-10 rounded-lg border bg-background px-3" /></label>
      <div className="sm:col-span-2"><button className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Submit request</button></div>
    </form>
  )
}
