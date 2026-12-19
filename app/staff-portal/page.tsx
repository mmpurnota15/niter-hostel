import type { Metadata } from 'next'
import Link from 'next/link'
import { SignOutButton } from '@/components/auth/sign-out-button'
import { AnnouncementList } from '@/components/student/announcement-list'
import { HostelLogo } from '@/components/hostel-logo'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { updateAssignedComplaintStatus } from './actions'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Staff Portal | NITER Girls Hostel' }

export default async function StaffPortalPage() {
  const user = await requireRole('staff')
  const supabase = await createClient()
  const { data: roleRecord } = await supabase.from('user_roles').select('university_id').eq('user_id', user.id).maybeSingle()
  const { data: member } = roleRecord?.university_id
    ? await supabase.from('staff').select('staff_id, staff_name, staff_code, sector, role').eq('staff_code', roleRecord.university_id).maybeSingle()
    : { data: null }
  const { data: complaints, error } = member
    ? await supabase.from('complaints').select('complaint_id, student_id, issue_description, status, date_filed, students(full_name)').eq('assigned_staff_id', member.staff_id).order('date_filed', { ascending: false })
    : { data: [], error: null }
  if (error) throw new Error('Could not load assigned complaints.')
  const rows = complaints ?? []

  const { data: announcements, error: announcementsError } = await supabase
    .from('announcements')
    .select('announcement_id, title, content, created_at, expires_at')
    .eq('is_published', true)
    .or(`expires_at.is.null,expires_at.gte.${new Date().toISOString()}`)
    .order('created_at', { ascending: false })

  if (announcementsError) {
    console.error('Staff announcements query failed:', announcementsError.message)
    throw new Error('Could not load hostel notices.')
  }

  return (
    <main className="min-h-dvh bg-background px-4 py-7 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-5xl space-y-7">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card px-5 py-4 shadow-sm sm:px-6">
          <div className="flex items-center gap-3"><HostelLogo /><div><p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">NITER Girls Hostel</p><p className="mt-1 text-sm font-bold">Staff Portal</p></div></div>
          <div className="flex items-center gap-2"><Link href="/account-settings" className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-secondary">Account settings</Link>{member?.sector === 'Kitchen' && <Link href="/staff-portal/meals" className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-secondary">Meal Collection</Link>}{member?.sector === 'Security' && <Link href="/staff-portal/security" className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-secondary">Security Portal</Link>}<div className="w-28"><SignOutButton /></div></div>
        </header>
        <section className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#123f34] via-[#1c624c] to-[#327b5c] px-6 py-7 text-white shadow-lg shadow-emerald-950/10 sm:px-8 sm:py-9">
          <div className="absolute -right-12 -top-16 -z-10 size-64 rounded-full border-[36px] border-white/5" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-100">Staff workspace · {member?.sector ?? 'General'}</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Welcome, {member?.staff_name ?? 'Staff member'}</h1>
          <p className="mt-2 text-sm leading-6 text-emerald-50/85">{member ? `${member.role} · ${member.sector ?? 'General'} · Staff ID ${member.staff_code}` : 'Your staff login is not linked to a staff record yet.'}</p>
        </section>
        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold tracking-tight">Hostel notices</h2><p className="text-sm text-muted-foreground">Important updates from the hostel administration.</p></div>
          <AnnouncementList announcements={announcements ?? []} />
        </section>
        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold tracking-tight">Assigned complaints</h2><p className="text-sm text-muted-foreground">Review reported issues and update their progress.</p></div>
          {rows.length === 0 ? <div className="rounded-xl border border-dashed border-border bg-card/70 p-10 text-center"><p className="font-medium">All clear for now</p><p className="mt-1 text-sm text-muted-foreground">No complaints are assigned to you right now.</p></div> : rows.map((complaint) => {
            const student = Array.isArray(complaint.students) ? complaint.students[0] : complaint.students
            return <article key={complaint.complaint_id} className="space-y-3 rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
              <div className="flex flex-wrap justify-between gap-2"><p className="font-semibold">Complaint #{complaint.complaint_id}</p><span className="rounded-full border border-border/60 bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{complaint.status}</span></div>
              <p className="text-sm text-muted-foreground">Submitted by {student?.full_name ?? `resident record #${complaint.student_id}`} · {complaint.date_filed ? new Date(complaint.date_filed).toLocaleString('en-BD') : '—'}</p>
              <p className="whitespace-pre-wrap text-sm leading-6">{complaint.issue_description}</p>
              {complaint.status?.toLowerCase() !== 'resolved' && <form action={updateAssignedComplaintStatus} className="flex flex-wrap gap-2 border-t border-border pt-4"><input type="hidden" name="complaint_id" value={complaint.complaint_id} /><button name="status" value="In Progress" className="h-9 rounded-lg border border-border bg-card px-3 text-sm font-medium transition hover:bg-secondary">Mark in progress</button><button name="status" value="Resolved" className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90">Mark resolved</button></form>}
            </article>
          })}
        </section>
      </div>
    </main>
  )
}
