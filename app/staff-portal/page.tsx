import type { Metadata } from 'next'
import Link from 'next/link'
import { SignOutButton } from '@/components/auth/sign-out-button'
import { ArrowRight, ClipboardList, UtensilsCrossed, ShieldCheck, Settings } from 'lucide-react'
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
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-[0_6px_24px_rgba(23,59,94,.05)] sm:px-6">
          <div className="flex items-center gap-3"><HostelLogo /><div><p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">NITER Girls Hostel</p><p className="mt-1 text-sm font-bold">Staff Portal</p></div></div>
          <div className="flex items-center gap-2"><Link href="/staff-portal/payments" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-secondary"><ClipboardList className="size-4" /> Salary history</Link><Link href="/account-settings" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-secondary"><Settings className="size-4" /> Account settings</Link>{member?.sector === 'Kitchen' && <Link href="/staff-portal/meals" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-secondary"><UtensilsCrossed className="size-4" /> Meal Collection</Link>}{member?.sector === 'Security' && <Link href="/staff-portal/security" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-secondary"><ShieldCheck className="size-4" /> Security Portal</Link>}<div className="w-28"><SignOutButton /></div></div>
        </header>
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#102B46] via-[#173B5E] to-[#245B86] px-6 py-8 text-white shadow-lg shadow-[#173B5E]/10 sm:px-9 sm:py-10">
          
          <p className="inline-flex w-fit rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D8E8F5]">Staff workspace · {member?.sector ?? 'General'}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-[34px]">Welcome, {member?.staff_name ?? 'Staff member'}</h1>
          <p className="mt-2 text-sm leading-6 text-white/75">{member ? `${member.role} · ${member.sector ?? 'General'} · Staff ID ${member.staff_code}` : 'Your staff login is not linked to a staff record yet.'}</p>
        </section>
        <section className="grid gap-3 sm:grid-cols-2">
          <Link href="#assigned-complaints" className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_5px_20px_rgba(23,59,94,.045)] transition-all hover:-translate-y-0.5 hover:border-[#b9ccdc] hover:shadow-[0_12px_28px_rgba(23,59,94,.09)]">
            <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#E8F0F7] text-[#245B86]"><ClipboardList className="size-5" /></span><div><p className="font-semibold">Assigned complaints</p><p className="text-sm text-muted-foreground">Review and update reported issues</p></div></div><ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1" />
          </Link>
          <Link href="#hostel-notices" className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_5px_20px_rgba(23,59,94,.045)] transition-all hover:-translate-y-0.5 hover:border-[#b9ccdc] hover:shadow-[0_12px_28px_rgba(23,59,94,.09)]">
            <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#edf2f8] text-[#486a91]"><ArrowRight className="size-5" /></span><div><p className="font-semibold">Hostel notices</p><p className="text-sm text-muted-foreground">See administration updates</p></div></div><ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1" />
          </Link>
        </section>
        <section id="hostel-notices" className="scroll-mt-24 space-y-3">
          <div><h2 className="text-lg font-semibold tracking-tight">Hostel notices</h2><p className="text-sm text-muted-foreground">Important updates from the hostel administration.</p></div>
          <AnnouncementList announcements={announcements ?? []} />
        </section>
        <section id="assigned-complaints" className="scroll-mt-24 space-y-3">
          <div><h2 className="text-lg font-semibold tracking-tight text-[#183650]">Assigned complaints</h2><p className="text-sm text-muted-foreground">Review reported issues and update their progress.</p></div>
          {rows.length === 0 ? <div className="rounded-2xl border border-dashed border-[#cbd9e5] bg-white/70 p-10 text-center"><p className="font-medium">All clear for now</p><p className="mt-1 text-sm text-muted-foreground">No complaints are assigned to you right now.</p></div> : rows.map((complaint) => {
            const student = Array.isArray(complaint.students) ? complaint.students[0] : complaint.students
            return <article key={complaint.complaint_id} className="space-y-4 rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-[0_6px_22px_rgba(23,59,94,.045)] transition-shadow hover:shadow-[0_12px_28px_rgba(23,59,94,.08)] sm:p-6">
              <div className="flex flex-wrap justify-between gap-2"><p className="font-semibold text-[#183650]">Complaint #{complaint.complaint_id}</p><span className={`rounded-full border px-3 py-1 text-xs font-semibold ${complaint.status?.toLowerCase() === "resolved" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : complaint.status?.toLowerCase() === "in progress" ? "border-blue-200 bg-blue-50 text-blue-700" : "border-amber-200 bg-amber-50 text-amber-700"}`}>{complaint.status}</span></div>
              <p className="text-sm text-muted-foreground">Submitted by {student?.full_name ?? `resident record #${complaint.student_id}`} · {complaint.date_filed ? new Date(complaint.date_filed).toLocaleString('en-BD') : '—'}</p>
              <p className="whitespace-pre-wrap text-sm leading-6">{complaint.issue_description}</p>
              {complaint.status?.toLowerCase() !== 'resolved' && <form action={updateAssignedComplaintStatus} className="flex flex-wrap gap-2 border-t border-[#e8eef4] pt-4"><input type="hidden" name="complaint_id" value={complaint.complaint_id} /><button name="status" value="In Progress" className="h-10 rounded-xl border border-[#d6e2ec] bg-white px-4 text-sm font-semibold text-[#29465f] transition hover:bg-[#f1f6fa]">Mark in progress</button><button name="status" value="Resolved" className="h-10 rounded-xl bg-[#245B86] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173B5E]">Mark resolved</button></form>}
            </article>
          })}
        </section>
      </div>
    </main>
  )
}
