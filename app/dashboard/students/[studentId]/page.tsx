import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Student Profile | NITER Girls Hostel' }

function dhakaDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function dateLabel(value: string | null) {
  if (!value) return '—'
  const date = value.length === 10 ? new Date(`${value}T12:00:00+06:00`) : new Date(value)
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function dateTimeLabel(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function monthLabel(value: string) {
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value.slice(0, 7)}-01T12:00:00Z`))
}

function one<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value
}

function Detail({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="break-words text-sm font-medium">{value || '—'}</p>
    </div>
  )
}

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ studentId: string }>
}) {
  await requireRole('admin')
  const { studentId: rawStudentId } = await params
  const studentId = Number(rawStudentId)
  if (!Number.isSafeInteger(studentId) || studentId <= 0) notFound()

  const supabase = await createClient()
  const { data: student, error: studentError } = await supabase
    .from('students')
    .select('student_id, university_id, full_name, email, phone, guardian_name, guardian_phone, department, batch, blood_group, room_id')
    .eq('student_id', studentId)
    .maybeSingle()

  if (studentError) {
    console.error('Student profile query failed:', studentError.message)
    throw new Error('Could not load this student profile.')
  }
  if (!student) notFound()

  const [
    { data: room, error: roomError },
    { data: account, error: accountError },
    { data: payments, error: paymentsError },
    { data: collections, error: collectionsError },
    { data: complaints, error: complaintsError },
  ] = await Promise.all([
    student.room_id
      ? supabase.from('rooms').select('room_number, room_type, annual_rent, total_beds').eq('room_id', student.room_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    supabase.from('user_roles').select('user_id').eq('university_id', student.university_id).eq('role', 'student').maybeSingle(),
    supabase.from('meal_payments').select('payment_id, covered_month, amount_paid, credits_granted, credits_remaining, paid_at, expires_on').eq('student_id', student.student_id).order('covered_month', { ascending: false }).limit(10),
    supabase.from('meal_collections').select('collection_id, meal_date, meal_type, collected_at').eq('student_id', student.student_id).order('meal_date', { ascending: false }).order('collected_at', { ascending: false }).limit(10),
    supabase.from('complaints').select('complaint_id, issue_description, status, date_filed, assigned_staff_id, staff:staff(staff_name, staff_code)').eq('student_id', student.student_id).order('date_filed', { ascending: false }).limit(10),
  ])

  const queryError = roomError || accountError || paymentsError || collectionsError || complaintsError
  if (queryError) {
    console.error('Student profile details query failed:', queryError.message)
    throw new Error('Could not load all student profile details.')
  }

  const paymentRows = payments ?? []
  const today = dhakaDate()
  const currentMonth = `${today.slice(0, 7)}-01`
  const availableCredits = paymentRows
    .filter((payment) => payment.covered_month <= currentMonth && payment.expires_on >= today)
    .reduce((sum, payment) => sum + payment.credits_remaining, 0)
  const currentMonthPaid = paymentRows.some((payment) => payment.covered_month === currentMonth)
  const complaintRows = complaints ?? []
  const activeComplaints = complaintRows.filter((complaint) => complaint.status?.toLowerCase() !== 'resolved').length

  return (
    <DashboardShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <Link href="/dashboard/students" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <span aria-hidden="true">←</span> Back to Student Management
        </Link>

        <header className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <InitialsAvatar name={student.full_name} />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">Student profile</p>
            <h1 className="text-2xl font-semibold tracking-tight">{student.full_name}</h1>
            <p className="mt-1 font-mono text-sm text-muted-foreground">{student.university_id}</p>
          </div>
          <Link href={`/dashboard/students/${student.student_id}/edit`} className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90">Edit student details</Link>
          <span className={`rounded-full px-3 py-1.5 text-xs font-medium ${account ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
            {account ? 'Login account created' : 'No login account'}
          </span>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Room</p>
            <p className="mt-1 text-2xl font-semibold">{room?.room_number ? `Room ${room.room_number}` : 'Not assigned'}</p>
            <p className="mt-1 text-xs text-muted-foreground">{room?.room_type ?? 'Room allocation'}</p>
          </article>
          <article className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">Available meal credits</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{availableCredits}</p>
            <p className="mt-1 text-xs text-muted-foreground">Valid paid credits as of today</p>
          </article>
          <article className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">This month's payment</p>
            <p className="mt-1 text-2xl font-semibold">{currentMonthPaid ? 'Recorded' : 'Not recorded'}</p>
            <p className="mt-1 text-xs text-muted-foreground">{monthLabel(currentMonth)}</p>
          </article>
          <article className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">Active complaints</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{activeComplaints}</p>
            <p className="mt-1 text-xs text-muted-foreground">Among the latest 10 complaints</p>
          </article>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
            <div><h2 className="font-semibold">Personal information</h2><p className="text-sm text-muted-foreground">Student's registered details</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Full name" value={student.full_name} />
              <Detail label="University ID" value={student.university_id} />
              <Detail label="Email" value={student.email} />
              <Detail label="Phone" value={student.phone} />
              <Detail label="Department" value={student.department} />
              <Detail label="Batch" value={student.batch} />
              <Detail label="Blood group" value={student.blood_group} />
              <Detail label="Room number" value={room?.room_number ? `Room ${room.room_number}` : 'Not assigned'} />
            </div>
          </article>

          <article className="space-y-4 rounded-xl border bg-card p-5">
            <div><h2 className="font-semibold">Guardian information</h2><p className="text-sm text-muted-foreground">Emergency contact details</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Guardian name" value={student.guardian_name} />
              <Detail label="Guardian phone" value={student.guardian_phone} />
            </div>
            <div className="border-t pt-4">
              <h3 className="mb-3 text-sm font-semibold">Room information</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Detail label="Room type" value={room?.room_type} />
                <Detail label="Annual room rent" value={room ? `৳${Number(room.annual_rent).toLocaleString('en-BD')}` : null} />
                <Detail label="Room capacity" value={room?.total_beds} />
              </div>
            </div>
          </article>
        </section>

        <section className="space-y-3 rounded-2xl border bg-card p-5 shadow-sm">
          <div><h2 className="font-semibold">Meal payment history</h2><p className="text-sm text-muted-foreground">Latest 10 payment records</p></div>
          {paymentRows.length === 0 ? <p className="text-sm text-muted-foreground">No meal payments recorded.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="text-xs text-muted-foreground"><tr><th className="pb-2 pr-4 font-medium">Month</th><th className="pb-2 pr-4 font-medium">Amount</th><th className="pb-2 pr-4 font-medium">Credits</th><th className="pb-2 pr-4 font-medium">Remaining</th><th className="pb-2 pr-4 font-medium">Paid</th><th className="pb-2 font-medium">Expires</th></tr></thead>
                <tbody className="divide-y">
                  {paymentRows.map((payment) => <tr key={payment.payment_id}>
                    <td className="py-3 pr-4">{monthLabel(payment.covered_month)}</td>
                    <td className="py-3 pr-4 tabular-nums">৳{Number(payment.amount_paid).toLocaleString('en-BD')}</td>
                    <td className="py-3 pr-4 tabular-nums">{payment.credits_granted}</td>
                    <td className="py-3 pr-4 tabular-nums">{payment.credits_remaining}</td>
                    <td className="py-3 pr-4">{dateLabel(payment.paid_at.slice(0, 10))}</td>
                    <td className="py-3">{dateLabel(payment.expires_on)}</td>
                  </tr>)}
                </tbody>
              </table>
            </div>
          )}
          <Link href="/dashboard/payments" className="inline-flex text-sm font-medium text-primary hover:underline">Open Meal Payments</Link>
        </section>

        <section className="space-y-3 rounded-xl border bg-card p-5">
          <div><h2 className="font-semibold">Recent meal collections</h2><p className="text-sm text-muted-foreground">Latest 10 collected meals</p></div>
          {collections?.length ? (
            <div className="divide-y">
              {collections.map((record) => <div key={record.collection_id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div><p className="font-medium">{record.meal_type}</p><p className="text-xs text-muted-foreground">{dateLabel(record.meal_date)}</p></div>
                <p className="text-xs text-muted-foreground">Recorded {dateTimeLabel(record.collected_at)}</p>
              </div>)}
            </div>
          ) : <p className="text-sm text-muted-foreground">No meal collections recorded.</p>}
          <Link href="/dashboard/meals" className="inline-flex text-sm font-medium text-primary hover:underline">Open Daily Meal Records</Link>
        </section>

        <section className="space-y-3 rounded-xl border bg-card p-5">
          <div><h2 className="font-semibold">Complaint history</h2><p className="text-sm text-muted-foreground">Latest 10 complaints submitted by this student</p></div>
          {complaintRows.length === 0 ? <p className="text-sm text-muted-foreground">No complaints submitted.</p> : (
            <div className="space-y-3">
              {complaintRows.map((complaint) => {
                const assignedStaff = one(complaint.staff)
                return <article key={complaint.complaint_id} className="rounded-xl border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">Complaint #{complaint.complaint_id}</p>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs">{complaint.status ?? 'Pending'}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{complaint.issue_description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">Filed {dateTimeLabel(complaint.date_filed)} · Assigned to {assignedStaff ? `${assignedStaff.staff_name} (${assignedStaff.staff_code})` : 'Not assigned'}</p>
                </article>
              })}
            </div>
          )}
          <Link href="/dashboard/complaints" className="inline-flex text-sm font-medium text-primary hover:underline">Open Complaint Management</Link>
        </section>
      </div>
    </DashboardShell>
  )
}
