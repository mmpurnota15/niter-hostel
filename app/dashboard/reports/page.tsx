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
function Metric({ label, value, note, href }: { label: string; value: string | number; note: string; href: string }) {
  return <Link href={href} className="group block rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_5px_22px_rgba(23,59,94,.05)] transition-all hover:-translate-y-1 hover:border-[#9bbbd5] hover:shadow-[0_8px_26px_rgba(23,59,94,.09)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]"><p className="text-[13px] font-medium text-slate-500">{label}</p><p className="mt-3 text-[28px] font-bold leading-none tracking-tight text-[#173B5E] tabular-nums">{value}</p><p className="mt-2 text-xs leading-5 text-slate-500">{note}</p><p className="mt-2 text-xs font-semibold text-[#245B86]">Open details ↗</p></Link>
}

export default async function HostelAnalyticsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requireRole('admin')
  const params = await searchParams
  const requestedMonth = params.month ?? ''
  const selectedMonth = /^\d{4}-\d{2}$/.test(requestedMonth) && !Number.isNaN(Date.parse(`${requestedMonth}-01T00:00:00Z`)) ? requestedMonth : dhakaMonth()
  const { start, end } = monthBounds(selectedMonth)
  const [selectedYear, selectedMonthNumber] = selectedMonth.split('-').map(Number)
  const paymentRangeStart = new Date(Date.UTC(selectedYear, selectedMonthNumber - 6, 1)).toISOString().slice(0, 10)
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
    supabase.from('meal_payments').select('payment_id, student_id, amount_paid, covered_month').gte('covered_month', paymentRangeStart).lte('covered_month', start),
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
  const paymentRowsAll = payments ?? []
  const paymentRows = paymentRowsAll.filter((row) => row.covered_month === start)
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
  const mealByDay = new Map<string, { lunch: number; dinner: number }>()
  for (const row of mealRows) {
    const day = String(row.meal_date).slice(0, 10)
    const counts = mealByDay.get(day) ?? { lunch: 0, dinner: 0 }
    if (row.meal_type === 'Lunch') counts.lunch += 1
    if (row.meal_type === 'Dinner') counts.dinner += 1
    mealByDay.set(day, counts)
  }
  const daysInMonth = new Date(Date.UTC(selectedYear, selectedMonthNumber, 0)).getUTCDate()
  const mealTrend = Array.from({ length: daysInMonth }, (_, index) => {
    const day = String(index + 1).padStart(2, '0')
    const date = `${selectedMonth}-${day}`
    return { date, day: index + 1, ...(mealByDay.get(date) ?? { lunch: 0, dinner: 0 }) }
  })
  const mealChartMax = Math.max(4, ...mealTrend.map((item) => Math.max(item.lunch, item.dinner)))
  const mealChartStep = Math.max(1, Math.ceil(mealChartMax / 4))
  const paymentByMonth = new Map<string, number>()
  for (const row of paymentRowsAll) {
    const month = String(row.covered_month).slice(0, 7)
    paymentByMonth.set(month, (paymentByMonth.get(month) ?? 0) + Number(row.amount_paid || 0))
  }
  const paymentTrend = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(selectedYear, selectedMonthNumber - 6 + index, 1))
    const key = date.toISOString().slice(0, 7)
    return { month: new Intl.DateTimeFormat('en', { month: 'short' }).format(date), amount: paymentByMonth.get(key) ?? 0 }
  })
  const maxPayment = Math.max(1, ...paymentTrend.map((item) => item.amount))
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
          <Metric label="Registered students" value={studentRows.length} note={`${studentRows.filter((student) => student.room_id !== null).length} currently assigned to rooms`} href="/dashboard/students" />
          <Metric label="Room occupancy" value={`${occupancy}%`} note={`${occupiedBeds} occupied of ${totalBeds} total beds · ${availableBeds} available`} href="/dashboard/rooms" />
          <Metric label="Complaints this month" value={complaintRows.length} note={`${openComplaints} active · ${resolvedComplaints} resolved`} href="/dashboard/complaints" />
          <Metric label="Staff members" value={staffRows.length} note="Current registered staff records" href="/dashboard/staff" />
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Metric label="Meals collected" value={mealRows.length} note={`${lunchCount} lunches · ${dinnerCount} dinners`} href="/dashboard/meals" />
          <Metric label="Meal payments recorded" value={`৳${paymentTotal.toLocaleString('en-BD')}`} note={`${paymentRows.length} payment entries for ${monthLabel(selectedMonth)}`} href="/dashboard/payments" />
          <Metric label="Students with payment" value={paidStudentCount} note="Distinct students with a payment for this month" href="/dashboard/payments" />
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <article className="rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_5px_22px_rgba(23,59,94,.04)]">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-semibold">Daily meal collection</h2><p className="mt-1 text-sm text-muted-foreground">Lunch and dinner collections across {monthLabel(selectedMonth)}</p></div><span className="rounded-full bg-[#e8f0f7] px-3 py-1 text-xs font-semibold text-[#245B86]">{mealRows.length} meals</span></div>
            <div className="mt-5">
              <div className="mb-4 flex flex-wrap gap-4 text-xs text-slate-600"><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-sm bg-[#245B86]" /> Lunch</span><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-sm bg-[#8BBCE8]" /> Dinner</span></div>
              {mealRows.length === 0 ? <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No meal collections recorded for this month.</p> : <>
                <div className="flex items-stretch gap-2">
                  <div className="flex w-7 shrink-0 flex-col justify-between pb-7 pt-1 text-right text-[10px] tabular-nums text-slate-400">
                    {[4, 3, 2, 1, 0].map((tick) => <span key={tick}>{mealChartStep * tick}</span>)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <svg viewBox="0 0 620 190" role="img" aria-label={`Daily lunch and dinner collections for ${monthLabel(selectedMonth)}`} className="h-auto w-full">
                      {[18, 54, 90, 126, 162].map((y, index) => <line key={y} x1="4" x2="616" y1={y} y2={y} stroke="#e2e8f0" strokeDasharray="3 4" />)}
                      {mealTrend.map((item, index) => {
                        const slot = 612 / daysInMonth
                        const x = 4 + index * slot + slot * 0.18
                        const barWidth = Math.max(2, slot * 0.27)
                        const lunchHeight = item.lunch / (mealChartStep * 4) * 144
                        const dinnerHeight = item.dinner / (mealChartStep * 4) * 144
                        return <g key={item.date}>
                          <rect x={x} y={162 - lunchHeight} width={barWidth} height={lunchHeight} rx="1.5" fill="#245B86"><title>{`Day ${item.day}: ${item.lunch} lunch collections`}</title></rect>
                          <rect x={x + barWidth + 1} y={162 - dinnerHeight} width={barWidth} height={dinnerHeight} rx="1.5" fill="#8BBCE8"><title>{`Day ${item.day}: ${item.dinner} dinner collections`}</title></rect>
                        </g>
                      })}
                      {mealTrend.filter((item) => item.day === 1 || item.day % 5 === 0 || item.day === daysInMonth).map((item) => <text key={item.day} x={4 + (item.day - 0.5) * (612 / daysInMonth)} y="183" textAnchor="middle" fontSize="10" fill="#64748b">{item.day}</text>)}
                    </svg>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">Each pair of bars represents one calendar day. Days without collections are shown as zero.</p>
              </>}
            </div>
          </article>

          <article className="rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_5px_22px_rgba(23,59,94,.04)]">
            <div><h2 className="font-semibold">Complaint status</h2><p className="mt-1 text-sm text-muted-foreground">Monthly complaint records by current status</p></div>
            <div className="mt-5 flex flex-wrap items-center gap-6">
              <div className="relative size-36 shrink-0 rounded-full" style={{ background: complaintRows.length ? `conic-gradient(#245B86 0% ${resolvedComplaints / complaintRows.length * 100}%, #F59E0B ${resolvedComplaints / complaintRows.length * 100}% 100%)` : '#e2e8f0' }}><div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-white"><strong className="text-2xl text-[#173B5E]">{complaintRows.length}</strong><span className="text-[10px] text-slate-500">complaints</span></div></div>
              <div className="min-w-[130px] flex-1 space-y-3 text-sm"><div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-[#245B86]" /> Resolved</span><strong>{resolvedComplaints}</strong></div><div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-amber-500" /> Active / unresolved</span><strong>{openComplaints}</strong></div><p className="text-xs text-slate-500">{complaintRows.length ? Math.round(resolvedComplaints / complaintRows.length * 100) : 0}% resolved in selected month</p></div>
            </div>
            <Link href="/dashboard/complaints" className="mt-5 inline-flex text-sm font-medium text-primary hover:underline">Manage complaints →</Link>
          </article>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <article className="rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_5px_22px_rgba(23,59,94,.04)]">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-semibold">Meal payments</h2><p className="mt-1 text-sm text-muted-foreground">Recorded payment totals over six months</p></div><span className="rounded-full bg-[#e8f0f7] px-3 py-1 text-xs font-semibold text-[#245B86]">BDT</span></div>
            <div className="mt-6 flex h-40 items-end gap-3 border-b border-slate-200 px-1">
              {paymentTrend.map((item) => <div key={item.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><span className="text-[10px] font-medium text-slate-600">{item.amount ? item.amount.toLocaleString('en-BD') : '—'}</span><div className="w-full max-w-12 rounded-t-md bg-[#245B86] transition-all" style={{ height: `${item.amount ? Math.max(5, item.amount / maxPayment * 100) : 2}%`, opacity: item.amount ? 1 : 0.18 }} /><span className="text-[11px] text-slate-500">{item.month}</span></div>)}
            </div>
            <p className="mt-3 text-xs text-slate-500">Selected month total: <strong className="text-[#173B5E]">৳{paymentTotal.toLocaleString('en-BD')}</strong>. Months without payment records are shown as zero.</p>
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
