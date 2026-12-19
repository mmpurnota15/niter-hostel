import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Staff Profile | NITER Girls Hostel' }

function dateTimeLabel(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function Detail({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="break-words text-sm font-medium">{value ?? '—'}</p>
    </div>
  )
}

export default async function StaffProfilePage({
  params,
}: {
  params: Promise<{ staffId: string }>
}) {
  await requireRole('admin')
  const { staffId: rawStaffId } = await params
  const staffId = Number(rawStaffId)
  if (!Number.isSafeInteger(staffId) || staffId <= 0) notFound()

  const supabase = await createClient()
  const { data: member, error: memberError } = await supabase
    .from('staff')
    .select('staff_id, staff_code, staff_name, email, phone, role, sector, salary')
    .eq('staff_id', staffId)
    .maybeSingle()

  if (memberError) {
    console.error('Staff profile query failed:', memberError.message)
    throw new Error('Could not load this staff profile.')
  }
  if (!member) notFound()

  const [
    { data: account, error: accountError },
    { data: complaints, error: complaintsError },
  ] = await Promise.all([
    supabase.from('user_roles').select('user_id').eq('university_id', member.staff_code).eq('role', 'staff').maybeSingle(),
    supabase.from('complaints').select('complaint_id, issue_description, status, date_filed, students(full_name, university_id)').eq('assigned_staff_id', member.staff_id).order('date_filed', { ascending: false }).limit(20),
  ])

  if (accountError || complaintsError) {
    console.error('Staff profile details query failed:', accountError?.message ?? complaintsError?.message)
    throw new Error('Could not load all staff profile details.')
  }

  const complaintRows = complaints ?? []
  const activeCount = complaintRows.filter((complaint) => complaint.status?.toLowerCase() !== 'resolved').length
  const resolvedCount = complaintRows.filter((complaint) => complaint.status?.toLowerCase() === 'resolved').length

  return (
    <DashboardShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <span aria-hidden="true">←</span> Back to Dashboard
        </Link>

        <header className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <InitialsAvatar name={member.staff_name} />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">Staff profile</p>
            <h1 className="text-2xl font-semibold tracking-tight">{member.staff_name}</h1>
            <p className="mt-1 font-mono text-sm text-muted-foreground">{member.staff_code}</p>
          </div>
          <Link href={`/dashboard/staff/${member.staff_id}/edit`} className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90">Edit staff details</Link>
          <span className={`rounded-full px-3 py-1.5 text-xs font-medium ${account ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
            {account ? 'Login account created' : 'No login account'}
          </span>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          <article className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Assigned complaints</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{complaintRows.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">Latest 20 assignments</p>
          </article>
          <article className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">Active complaints</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{activeCount}</p>
            <p className="mt-1 text-xs text-muted-foreground">Pending or in progress</p>
          </article>
          <article className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">Resolved complaints</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{resolvedCount}</p>
            <p className="mt-1 text-xs text-muted-foreground">Among the latest 20 assignments</p>
          </article>
        </section>

        <section className="rounded-xl border bg-card p-5">
          <div className="mb-4"><h2 className="font-semibold">Employment information</h2><p className="text-sm text-muted-foreground">Registered staff details</p></div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="Full name" value={member.staff_name} />
            <Detail label="Staff code" value={member.staff_code} />
            <Detail label="Email" value={member.email} />
            <Detail label="Phone" value={member.phone} />
            <Detail label="Position" value={member.role} />
            <Detail label="Sector" value={member.sector} />
            <Detail label="Monthly salary" value={member.salary == null ? '—' : `৳${Number(member.salary).toLocaleString('en-BD')}`} />
            <Detail label="Login account" value={account ? 'Created' : 'Not created'} />
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border bg-card p-5 shadow-sm">
          <div><h2 className="font-semibold">Assigned complaint history</h2><p className="text-sm text-muted-foreground">Latest 20 complaints assigned to this staff member</p></div>
          {complaintRows.length === 0 ? <p className="text-sm text-muted-foreground">No complaints assigned to this staff member.</p> : (
            <div className="space-y-3">
              {complaintRows.map((complaint) => {
                const student = Array.isArray(complaint.students) ? complaint.students[0] : complaint.students
                return (
                  <article key={complaint.complaint_id} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium">Complaint #{complaint.complaint_id}</p>
                      <span className="rounded-full bg-muted px-2.5 py-1 text-xs">{complaint.status ?? 'Pending'}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{complaint.issue_description}</p>
                    <p className="mt-2 text-xs text-muted-foreground">Submitted by {student ? `${student.full_name} (${student.university_id})` : 'Unknown student'} · {dateTimeLabel(complaint.date_filed)}</p>
                  </article>
                )
              })}
            </div>
          )}
          <Link href="/dashboard/complaints" className="inline-flex text-sm font-medium text-primary hover:underline">Open Complaint Management</Link>
        </section>
      </div>
    </DashboardShell>
  )
}
