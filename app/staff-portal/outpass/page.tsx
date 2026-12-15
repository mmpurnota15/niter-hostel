import Link from 'next/link'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { recordLeaveExit, recordLeaveReturn } from './actions'

export const dynamic = 'force-dynamic'

function dateLabel(value: string) {
  return new Date(value).toLocaleString('en-BD', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' })
}

export default async function SecurityOutpassPage() {
  const user = await requireRole('staff')
  const supabase = await createClient()
  const { data: role } = await supabase.from('user_roles').select('university_id').eq('user_id', user.id).maybeSingle()
  const { data: member } = role?.university_id ? await supabase.from('staff').select('staff_name, sector').eq('staff_code', role.university_id).maybeSingle() : { data: null }
  if (member?.sector !== 'Security') throw new Error('This page is available to Security staff only.')
  const { data: requests, error } = await supabase.from('leave_requests').select('*, students(full_name, university_id, room_id)').in('status', ['Approved','Completed']).order('expected_return_at')
  if (error) throw new Error('Could not load approved outpasses.')
  const active = (requests ?? []).filter((r) => r.status === 'Approved')
  const completed = (requests ?? []).filter((r) => r.status === 'Completed')

  return <main className="min-h-dvh bg-background px-4 py-8"><div className="mx-auto max-w-4xl space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-muted-foreground">Security Staff · Outpass Desk</p><h1 className="text-2xl font-semibold">{member.staff_name}</h1><p className="text-sm text-muted-foreground">Record student exits and returns against Warden-approved requests.</p></div><Link href="/staff-portal" className="text-sm underline">Back to staff portal</Link></header>
    <section className="space-y-3"><h2 className="text-lg font-semibold">Approved requests</h2>{active.length === 0 ? <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No approved leave requests awaiting exit or return.</div> : active.map((item) => { const student = Array.isArray(item.students) ? item.students[0] : item.students; const overdue = new Date(item.expected_return_at).getTime() < Date.now() && !item.returned_at; return <article key={item.leave_request_id} className="space-y-3 rounded-xl border bg-card p-5"><div className="flex flex-wrap justify-between gap-2"><div><h3 className="font-semibold">{student?.full_name} · {student?.university_id}</h3><p className="text-sm text-muted-foreground">Room ID {student?.room_id ?? '—'} · {item.destination}</p></div><span className="rounded-full bg-muted px-3 py-1 text-xs">{overdue ? 'Overdue' : item.exited_at ? 'Outside' : 'Not exited'}</span></div><p className="text-sm">Expected return: {dateLabel(item.expected_return_at)}</p>{item.exited_at ? <><p className="text-xs text-muted-foreground">Exit recorded: {dateLabel(item.exited_at)}</p><form action={recordLeaveReturn}><input type="hidden" name="leave_request_id" value={item.leave_request_id}/><button className="h-9 rounded-lg bg-primary px-3 text-sm text-primary-foreground">Record return</button></form></> : <form action={recordLeaveExit}><input type="hidden" name="leave_request_id" value={item.leave_request_id}/><button className="h-9 rounded-lg bg-primary px-3 text-sm text-primary-foreground">Record exit</button></form>}</article>})}</section>
    <section className="space-y-3"><h2 className="text-lg font-semibold">Returned students · history</h2>{completed.length === 0 ? <p className="text-sm text-muted-foreground">No completed outpasses yet.</p> : completed.slice(0,20).map((item) => { const student = Array.isArray(item.students) ? item.students[0] : item.students; return <div key={item.leave_request_id} className="flex flex-wrap justify-between gap-2 rounded-lg border p-3 text-sm"><span>{student?.full_name} · {student?.university_id}</span><span className="text-muted-foreground">{item.returned_at ? dateLabel(item.returned_at) : '—'}</span></div>})}</section>
  </div></main>
}
