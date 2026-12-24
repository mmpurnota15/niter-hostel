import type { Metadata } from 'next'
import Link from 'next/link'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Monthly Meal Report | NITER Girls Hostel' }

type Student = { student_id: number; university_id: string; full_name: string }
type Collection = { student_id: number; meal_type: 'Lunch' | 'Dinner' }
type Payment = { student_id: number; amount_paid: number; credits_remaining: number; expires_on: string }

function dhakaMonth() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit' }).format(new Date())
}
function monthBounds(month: string) {
  const [year, monthNumber] = month.split('-').map(Number)
  const start = `${month}-01`
  const end = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10)
  return { start, end }
}
function monthLabel(month: string) {
  return new Intl.DateTimeFormat('en-BD', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-15T12:00:00Z`))
}

export default async function MonthlyMealReportPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>
}) {
  await requireRole('admin')
  const params = await searchParams
  const requestedMonth = params.month ?? ''
  const selectedMonth = /^\d{4}-\d{2}$/.test(requestedMonth) &&
    !Number.isNaN(Date.parse(`${requestedMonth}-01T00:00:00Z`))
    ? requestedMonth
    : dhakaMonth()
  const { start, end } = monthBounds(selectedMonth)
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  const currentMonth = dhakaMonth()
  const supabase = await createClient()

  const [
    { data: students, error: studentsError },
    { data: collections, error: collectionsError },
    { data: monthPayments, error: monthPaymentsError },
    { data: activePayments, error: activePaymentsError },
  ] = await Promise.all([
    supabase.from('students').select('student_id, university_id, full_name').order('university_id'),
    supabase.from('meal_collections').select('student_id, meal_type').gte('meal_date', start).lte('meal_date', end),
    supabase.from('meal_payments').select('student_id, amount_paid').eq('covered_month', start),
    supabase.from('meal_payments').select('student_id, credits_remaining, expires_on').lte('covered_month', `${currentMonth}-01`).gte('expires_on', today),
  ])

  if (studentsError || collectionsError || monthPaymentsError || activePaymentsError) {
    console.error('Monthly meal report query failed:', studentsError?.message, collectionsError?.message, monthPaymentsError?.message, activePaymentsError?.message)
    throw new Error('Could not load the monthly meal report.')
  }

  const studentRows = (students ?? []) as Student[]
  const collectionRows = (collections ?? []) as Collection[]
  const paymentRows = (monthPayments ?? []) as Pick<Payment, 'student_id' | 'amount_paid'>[]
  const activeCreditRows = (activePayments ?? []) as Pick<Payment, 'student_id' | 'credits_remaining' | 'expires_on'>[]
  const paidIds = new Set(paymentRows.map((payment) => payment.student_id))
  const totals = new Map<number, { lunch: number; dinner: number }>()
  for (const row of collectionRows) {
    const current = totals.get(row.student_id) ?? { lunch: 0, dinner: 0 }
    if (row.meal_type === 'Lunch') current.lunch += 1
    if (row.meal_type === 'Dinner') current.dinner += 1
    totals.set(row.student_id, current)
  }
  const balances = new Map<number, number>()
  for (const row of activeCreditRows) balances.set(row.student_id, (balances.get(row.student_id) ?? 0) + row.credits_remaining)
  const lunchTotal = collectionRows.filter((row) => row.meal_type === 'Lunch').length
  const dinnerTotal = collectionRows.filter((row) => row.meal_type === 'Dinner').length
  const paidTotal = paymentRows.reduce((sum, payment) => sum + Number(payment.amount_paid), 0)
  const paidStudents = studentRows.filter((student) => paidIds.has(student.student_id)).length
  const unpaidStudents = studentRows.length - paidStudents
  const isCurrentOrFuture = selectedMonth >= currentMonth

  return (
    <DashboardShell>
      <div className="space-y-7">
        <header>
          <p className="text-sm text-muted-foreground">NITER Girls Hostel · Warden</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#173b5e] sm:text-3xl">Monthly Meal Report</h1>
          <p className="mt-2 text-sm leading-6 text-[#61778b]">Meal collection and payment summary for {monthLabel(selectedMonth)}.</p>
        </header>

        <nav aria-label="Meal system navigation" className="flex flex-wrap gap-2 rounded-xl border bg-card p-2">
          <Link href="/dashboard/meals" className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">Daily Meal Records</Link>
          <Link href="/dashboard/meals/reports" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Monthly Report</Link>
          <Link href="/dashboard/payments" className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">Meal Payments</Link>
        </nav>

        <section className="rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm">
          <form method="get" className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-sm font-medium">Report month
              <input type="month" name="month" max={currentMonth} defaultValue={selectedMonth} className="h-10 rounded-md border bg-background px-3 font-normal" />
            </label>
            <button className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">View report</button>
            <Link href="/dashboard/meals/reports" className="h-10 rounded-md border px-4 py-2 text-sm">Current month</Link>
            <a href={`/api/dashboard/meals/reports/export?month=${selectedMonth}`} className="inline-flex h-10 items-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted">Export for Excel (.csv)</a>
          </form>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm"><p className="text-sm text-muted-foreground">Lunches collected</p><p className="mt-1 text-2xl font-semibold tabular-nums">{lunchTotal}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Dinners collected</p><p className="mt-1 text-2xl font-semibold tabular-nums">{dinnerTotal}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Monthly payments received</p><p className="mt-1 text-2xl font-semibold tabular-nums">৳{paidTotal.toLocaleString('en-BD')}</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Students paid</p><p className="mt-1 text-2xl font-semibold tabular-nums">{paidStudents}<span className="text-sm font-normal text-muted-foreground"> / {studentRows.length}</span></p></div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Total meals collected</p><p className="mt-1 text-2xl font-semibold tabular-nums">{collectionRows.length}</p><p className="mt-1 text-xs text-muted-foreground">Lunch + dinner records during {monthLabel(selectedMonth)}.</p></div>
          <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Students without payment</p><p className="mt-1 text-2xl font-semibold tabular-nums">{unpaidStudents}</p><p className="mt-1 text-xs text-muted-foreground">No payment record found for this selected month.</p></div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#dce7f0] bg-white shadow-sm">
          <div className="border-b border-[#e5edf4] bg-[#f6f9fc] p-5">
            <h2 className="font-semibold">Student-wise meal summary</h2>
            <p className="text-sm text-muted-foreground">Collection counts and payment status for {monthLabel(selectedMonth)}. Remaining credits show the student's currently valid balance as of {today}.</p>
          </div>
          {studentRows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No student records found.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Lunch</th><th className="px-4 py-3 font-medium">Dinner</th><th className="px-4 py-3 font-medium">Total meals</th><th className="px-4 py-3 font-medium">Payment</th><th className="px-4 py-3 font-medium">Current credits</th></tr></thead>
                <tbody className="divide-y divide-border/70">
                  {studentRows.map((student) => {
                    const count = totals.get(student.student_id) ?? { lunch: 0, dinner: 0 }
                    return <tr key={student.student_id} className="transition-colors even:bg-muted/15 hover:bg-secondary/30">
                      <td className="px-4 py-3"><p className="font-medium">{student.full_name}</p><p className="text-xs text-muted-foreground">{student.university_id}</p></td>
                      <td className="px-4 py-3 tabular-nums">{count.lunch}</td>
                      <td className="px-4 py-3 tabular-nums">{count.dinner}</td>
                      <td className="px-4 py-3 font-medium tabular-nums">{count.lunch + count.dinner}</td>
                      <td className="px-4 py-3"><span className={paidIds.has(student.student_id) ? 'rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800' : 'rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800'}>{paidIds.has(student.student_id) ? 'Paid' : 'Unpaid'}</span></td>
                      <td className="px-4 py-3 tabular-nums">{balances.get(student.student_id) ?? 0}</td>
                    </tr>
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t px-4 py-3 text-xs text-muted-foreground">Showing {studentRows.length} students · {collectionRows.length} meal records · {paymentRows.length} payments for this month.</div>
        </section>
        {isCurrentOrFuture && <p className="text-xs text-muted-foreground">Payment status reflects whether a payment has been recorded for the selected month. The system's grace-period rule is not yet enabled.</p>}
      </div>
    </DashboardShell>
  )
}
