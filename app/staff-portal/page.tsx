import type { Metadata } from 'next'
import Link from 'next/link'
import { SignOutButton } from '@/components/auth/sign-out-button'
import { AnnouncementList } from '@/components/student/announcement-list'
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
    ? await supabase.from('complaints').select('complaint_id, issue_description, status, date_filed, students(full_name)').eq('assigned_staff_id', member.staff_id).order('date_filed', { ascending: false })
    : { data: [], error: null }
  if (error) throw new Error('Could not load assigned complaints.')
  const rows = complaints ?? []

  const { data: announcements, error: announcementsError } = await supabase
    .from('announcements')
    .select('announcement_id, title, content, created_at, expires_at')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (announcementsError) {
    console.error('Staff announcements query failed:', announcementsError.message)
    throw new Error('Could not load hostel notices.')
  }

  return (
    <main className="min-h-dvh bg-background px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-sm text-muted-foreground">NITER Girls Hostel · Staff Portal</p><h1 className="mt-1 text-2xl font-semibold">{member?.staff_name ?? 'Staff Portal'}</h1><p className="text-sm text-muted-foreground">{member ? `${member.role} · ${member.sector ?? 'General'} · ${member.staff_code}` : 'Your staff login is not linked to a staff record yet.'}</p></div>
          <div className="flex items-center gap-2"><Link href="/account-settings" className="rounded-lg border px-3 py-2 text-sm">Account settings</Link>{member?.sector === 'Kitchen' && <Link href="/staff-portal/meals" className="rounded-lg border px-3 py-2 text-sm">Meal Collection</Link>}{member?.sector === 'Security' && <Link href="/staff-portal/security" className="rounded-lg border px-3 py-2 text-sm">Security Portal</Link>}<div className="w-28"><SignOutButton /></div></div>
        </header>
        <AnnouncementList announcements={announcements ?? []} />
        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold">Assigned complaints</h2><p className="text-sm text-muted-foreground">Update the progress of issues assigned to you.</p></div>
          {rows.length === 0 ? <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No complaints are assigned to you right now.</div> : rows.map((complaint) => {
            const student = Array.isArray(complaint.students) ? complaint.students[0] : complaint.students
            return <article key={complaint.complaint_id} className="space-y-3 rounded-xl border bg-card p-5">
              <div className="flex flex-wrap justify-between gap-2"><p className="font-semibold">Complaint #{complaint.complaint_id}</p><span className="rounded-full bg-muted px-3 py-1 text-xs">{complaint.status}</span></div>
              <p className="text-sm text-muted-foreground">Submitted by {student?.full_name ?? 'Student'} · {complaint.date_filed ? new Date(complaint.date_filed).toLocaleString('en-BD') : '—'}</p>
              <p className="whitespace-pre-wrap text-sm leading-6">{complaint.issue_description}</p>
              {complaint.status?.toLowerCase() !== 'resolved' && <form action={updateAssignedComplaintStatus} className="flex flex-wrap gap-2 border-t pt-3"><input type="hidden" name="complaint_id" value={complaint.complaint_id} /><button name="status" value="In Progress" className="h-9 rounded-lg border px-3 text-sm">Mark in progress</button><button name="status" value="Resolved" className="h-9 rounded-lg bg-primary px-3 text-sm text-primary-foreground">Mark resolved</button></form>}
            </article>
          })}
        </section>
      </div>
    </main>
  )
}
