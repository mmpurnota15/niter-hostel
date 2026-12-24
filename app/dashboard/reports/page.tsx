import type { Metadata } from 'next'
import Link from 'next/link'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { PrintReportButton } from '@/components/dashboard/print-report-button'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Hostel Analytics & Reports | NITER Girls Hostel' }

function dhakaMonth() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit' }).format(new Date())
}
function monthBounds(month: string) {
  const [year, monthNumber] = month.split('-').map(Number)
  return { start: `${month}-01`, end: new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10) }
}
function monthLabel(month: string) {
  return new Intl.DateTimeFormat('en-BD', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-15T12:00:00Z`))
}
function dateTime(value: string) {
  return new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(new Date(value))
}
function Metric({ label, value, note }: { label: string; value: string | number; note: string }) {
  return <article className="rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_5px_22px_rgba(23,59,94,.05)] transition-shadow hover:shadow-[0_8px_26px_rgba(23,59,94,.09)]"><p className="text-[13px] font-medium text-slate-500">{label}</p><p className="mt-3 text-[28px] font-bold leading-none tracking-tight text-[#173B5E] tabular-nums">{value}</p><p className="mt-2 text-xs leading-5 text-slate-500">{note}</p></article>
}

export default async function HostelAnalyticsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requireRole('admin')
  const params = await searchParams
  const requestedMonth = params.month ?? ''
  const selectedMonth = /^\d{4}-\d{2}$/.test(requestedMonth) && !Number.isNaN(Date.parse(`${requestedMonth}-01T00:00:00Z`)) ? requestedMonth : dhakaMonth()
  const { start, end } = monthBounds(selectedMonth)
  const supabase = await createClient()

  const [
    { data: students, error: studentsError },
    { data: rooms, error: roomsError },
    { data: staff, error: staffError },
    { data: complaints, error: complaintsError },
    { data: meals, error: mealsError },
    { data: payments, error: paymentsError },
    { data: activities, error: activitiesError },
  ] = await Promise.all([
    supabase.from('students').select('student_id, university_id, full_name, room_id').order('full_name'),
    supabase.from('rooms').select('room_id, room_number, total_beds').order('room_number'),
    supabase.from('staff').select('staff_id, staff_name, sector, role').order('staff_name'),
    supabase.from('complaints').select('complaint_id, status, date_filed').gte('date_filed', start).lte('date_filed', `${end}T23:59:59`),
    supabase.from('meal_collections').select('collection_id, meal_type, meal_date').gte('meal_date', start).lte('meal_date', end),
    supabase.from('meal_payments').select('payment_id, student_id, amount_paid, covered_month').eq('covered_month', start),
    supabase.from('activity_logs').select('activity_id, actor_identifier, actor_role, action, entity, record_id, created_at').gte('created_at', `${start}T00:00:00`).lte('created_at', `${end}T23:59:59`).order('created_at', { ascending: false }).limit(300),
  ])

  const queryError = studentsError || roomsError || staffError || complaintsError || mealsError || paymentsError || activitiesError
  if (queryError) {
    console.error('Hostel analytics query failed:', queryError.message)
    throw new Error('Could not load hostel analytics. Please refresh and try again.')
  }

  const studentRows = students ?? []
  const roomRows = rooms ?? []
  const staffRows = staff ?? []
  const complaintRows = complaints ?? []
  const mealRows = meals ?? []
  const paymentRows = payments ?? []
  const activityRows = activities ?? []
  const occupiedBeds = studentRows.filter((student) => student.room_id !== null).length
  const totalBeds = roomRows.reduce((sum, room) => sum + Number(room.total_beds || 0), 0)
  const availableBeds = Math.max(0, totalBeds - occupiedBeds)
  const occupancy = totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0
  const openComplaints = complaintRows.filter((row) => row.status?.toLowerCase() !== 'resolved').length
  const resolvedComplaints = complaintRows.length - openComplaints
  const lunchCount = mealRows.filter((row) => row.meal_type === 'Lunch').length
  const dinnerCount = mealRows.filter((row) => row.meal_type === 'Dinner').length
  const paymentTotal = paymentRows.reduce((sum, row) => sum + Number(row.amount_paid || 0), 0)
  const paidStudentCount = new Set(paymentRows.map((row) => row.student_id)).size
  const activityByEntity = new Map<string, number>()
  for (const row of activityRows) activityByEntity.set(row.entity, (activityByEntity.get(row.entity) ?? 0) + 1)
  const maxActivity = Math.max(1, ...activityByEntity.values())
  const sectorCounts = new Map<string, number>()
  for (const member of staffRows) {
    const sector = member.sector || member.role || 'Other'
    sectorCounts.set(sector, (sectorCounts.get(sector) ?? 0) + 1)
  }

  return (
    <DashboardShell>
      <div className="analytics-print-root space-y-7">
        <header className="relative isolate overflow-hidden rounded-[24px] bg-[#173B5E] px-6 py-7 text-white shadow-[0_14px_34px_rgba(23,59,94,.13)] sm:px-8 sm:py-8"><div className="absolute -right-16 -top-24 size-72 rounded-full border border-white/10" aria-hidden="true" /><div className="absolute -right-2 -top-16 size-52 rounded-full border border-white/10" aria-hidden="true" /><div className="relative">
          <p className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#dceaf5]">Warden workspace · Reporting</p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-[30px]">Hostel Analytics &amp; Reports</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">A monthly overview of accommodation, complaints, meal services, payments and recorded activity.</p></div></header>

        <section className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-[#dce6ef] bg-white p-4 shadow-[0_5px_22px_rgba(23,59,94,.04)]">
          <form method="get" className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-sm font-medium">Report month
              <input type="month" name="month" max={dhakaMonth()} defaultValue={selectedMonth} className="h-10 rounded-md border bg-background px-3 font-normal" />
            </label>
            <button className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Apply month</button>
            <Link href="/dashboard/reports" className="h-10 rounded-md border px-4 py-2 text-sm">Current month</Link>
          </form>
          <div className="flex flex-wrap gap-2 print:hidden">
            <a href={`/api/dashboard/reports/export?month=${selectedMonth}`} className="inline-flex h-10 items-center rounded-lg border border-[#cbdbe8] bg-[#f6f9fc] px-4 py-2 text-sm font-semibold text-[#245B86] transition hover:bg-[#e8f0f7]">Export CSV for Excel</a>
            <PrintReportButton />
            <Link href="/dashboard/meals/reports" className="inline-flex h-10 items-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted">Detailed meal report</Link>
          </div>
        </section>

        <p className="text-sm text-muted-foreground">Reporting period: <strong className="font-semibold text-foreground">{monthLabel(selectedMonth)}</strong>. Room and resident totals show current records; complaints, meals, payments and activity are filtered to the selected month.</p>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Registered students" value={studentRows.length} note={`${studentRows.filter((student) => student.room_id !== null).length} currently assigned to rooms`} />
          <Metric label="Room occupancy" value={`${occupancy}%`} note={`${occupiedBeds} occupied of ${totalBeds} total beds · ${availableBeds} available`} />
          <Metric label="Complaints this month" value={complaintRows.length} note={`${openComplaints} active · ${resolvedComplaints} resolved`} />
          <Metric label="Staff members" value={staffRows.length} note="Current registered staff records" />
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Metric label="Meals collected" value={mealRows.length} note={`${lunchCount} lunches · ${dinnerCount} dinners`} />
          <Metric label="Meal payments recorded" value={`৳${paymentTotal.toLocaleString('en-BD')}`} note={`${paymentRows.length} payment entries for ${monthLabel(selectedMonth)}`} />
          <Metric label="Students with payment" value={paidStudentCount} note="Distinct students with a payment for this month" />
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <article className="rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_5px_22px_rgba(23,59,94,.04)]">
            <div><h2 className="font-semibold">Complaint status</h2><p className="mt-1 text-sm text-muted-foreground">Monthly complaint records by current status</p></div>
            <div className="mt-5 space-y-4">
              <div><div className="mb-1.5 flex justify-between text-sm"><span>Active / unresolved</span><strong>{openComplaints}</strong></div><div className="h-2.5 rounded-full bg-amber-100"><div className="h-full rounded-full bg-amber-500" style={{ width: complaintRows.length ? `${openComplaints / complaintRows.length * 100}%` : '0%' }} /></div></div>
              <div><div className="mb-1.5 flex justify-between text-sm"><span>Resolved</span><strong>{resolvedComplaints}</strong></div><div className="h-2.5 rounded-full bg-blue-100"><div className="h-full rounded-full bg-blue-600" style={{ width: complaintRows.length ? `${resolvedComplaints / complaintRows.length * 100}%` : '0%' }} /></div></div>
            </div>
            <Link href="/dashboard/complaints" className="mt-5 inline-flex text-sm font-medium text-primary hover:underline">Manage complaints →</Link>
          </article>

          <article className="rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_5px_22px_rgba(23,59,94,.04)]">
            <div><h2 className="font-semibold">Staff by sector</h2><p className="mt-1 text-sm text-muted-foreground">Current staff distribution</p></div>
            <div className="mt-5 space-y-3">
              {Array.from(sectorCounts.entries()).map(([sector, count]) => <div key={sector}><div className="mb-1.5 flex justify-between text-sm"><span>{sector}</span><strong>{count}</strong></div><div className="h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${staffRows.length ? count / staffRows.length * 100 : 0}%` }} /></div></div>)}
              {staffRows.length === 0 && <p className="text-sm text-muted-foreground">No staff records yet.</p>}
            </div>
            <Link href="/dashboard/staff" className="mt-5 inline-flex text-sm font-medium text-primary hover:underline">View staff directory →</Link>
          </article>
        </section>

        <section className="rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_5px_22px_rgba(23,59,94,.04)]">
          <div className="mb-5"><h2 className="font-semibold">Recorded activity by section</h2><p className="mt-1 text-sm text-muted-foreground">Latest 300 activity records within the selected month</p></div>
          {activityByEntity.size === 0 ? <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No activity records found for this month.</p> : <div className="space-y-3">{Array.from(activityByEntity.entries()).sort((a, b) => b[1] - a[1]).map(([entity, count]) => <div key={entity}><div className="mb-1.5 flex justify-between text-sm"><span className="capitalize">{entity.replaceAll('_', ' ')}</span><strong>{count}</strong></div><div className="h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-sky-600" style={{ width: `${count / maxActivity * 100}%` }} /></div></div>)}</div>}
          <Link href="/dashboard/activity-log" className="mt-5 inline-flex text-sm font-medium text-primary hover:underline">Open activity log →</Link>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#dce6ef] bg-white shadow-[0_5px_22px_rgba(23,59,94,.04)]">
          <div className="border-b p-4"><h2 className="font-semibold">Recent monthly activity</h2><p className="text-sm text-muted-foreground">Latest events for {monthLabel(selectedMonth)}</p></div>
          {activityRows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No recorded activity for this month.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">When</th><th className="px-4 py-3 font-medium">Who</th><th className="px-4 py-3 font-medium">Action</th><th className="px-4 py-3 font-medium">Section</th><th className="px-4 py-3 font-medium">Record</th></tr></thead><tbody className="divide-y">{activityRows.slice(0, 15).map((row) => <tr key={row.activity_id}><td className="whitespace-nowrap px-4 py-3">{dateTime(row.created_at)}</td><td className="px-4 py-3">{row.actor_identifier || 'System'}<p className="text-xs text-muted-foreground">{row.actor_role || 'Unknown role'}</p></td><td className="px-4 py-3">{row.action}</td><td className="px-4 py-3 capitalize">{row.entity.replaceAll('_', ' ')}</td><td className="px-4 py-3">#{row.record_id}</td></tr>)}</tbody></table></div>}
          <div className="border-t px-4 py-3 text-xs text-muted-foreground">Showing up to 15 of {activityRows.length} queried records. Activity query is capped at 300 rows.</div>
        </section>
      </div>
    </DashboardShell>
  )
}
