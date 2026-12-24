import type { Metadata } from 'next'
import Link from 'next/link'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { recordHostelFeePayment, recordMealPayment, updateMealSettings } from './actions'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Payments & Receipts | NITER Girls Hostel' }

type Student = { student_id: number; university_id: string; full_name: string }
type Payment = {
  payment_id: number
  student_id: number
  covered_month: string
  amount_paid: number
  credits_granted: number
  credits_remaining: number
  paid_at: string
  expires_on: string
  payment_method: string
  transaction_reference: string | null
  student: Student | Student[] | null
}
type HostelFeePayment = {
  payment_id: number
  receipt_number: string
  student_id: number
  fee_category: string
  description: string
  amount_paid: number
  payment_method: string
  transaction_reference: string | null
  paid_at: string
  notes: string | null
  student: Student | Student[] | null
}

function monthNow() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit' }).format(new Date())
}
function monthLabel(value: string) {
  return new Intl.DateTimeFormat('en-BD', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`))
}
function dateTime(value: string) {
  return new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(new Date(value))
}
function one<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value
}

const errors: Record<string, string> = {
  settings: 'Enter a valid monthly fee and carry-forward setting.',
  invalid: 'Check the student, covered month and payment amount.',
  configure: 'Set the monthly fee before recording payments.',
  amount: 'The amount must exactly match the configured full monthly fee.',
  duplicate: 'A payment is already recorded for this student and month.',
  student: 'The selected student could not be found.',
  failed: 'The operation could not be completed. Please refresh and try again.',
  'hostel-invalid': 'Check the student, fee category, description, amount and payment method.',
}
const successes: Record<string, string> = {
  settings: 'Meal payment settings updated.',
  payment: 'Monthly payment recorded and meal credits added.',
  'hostel-payment': 'Hostel fee payment recorded. Its receipt is ready in the history below.',
}

export default async function MealPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>
}) {
  await requireRole('admin')
  const params = await searchParams
  const supabase = await createClient()
  const [{ data: settings, error: settingsError }, { data: students, error: studentsError }, { data: payments, error: paymentsError }, { data: hostelPayments, error: hostelPaymentsError }] = await Promise.all([
    supabase.from('meal_payment_settings').select('monthly_fee, carry_forward_months').eq('settings_id', true).maybeSingle(),
    supabase.from('students').select('student_id, university_id, full_name').order('university_id'),
    supabase.from('meal_payments').select('payment_id, student_id, covered_month, amount_paid, credits_granted, credits_remaining, paid_at, expires_on, payment_method, transaction_reference, student:students(full_name, university_id)').order('paid_at', { ascending: false }).limit(100),
    supabase.from('hostel_fee_payments').select('payment_id, receipt_number, student_id, fee_category, description, amount_paid, payment_method, transaction_reference, paid_at, notes, student:students(full_name, university_id)').order('paid_at', { ascending: false }).limit(200),
  ])
  if (settingsError || studentsError || paymentsError || hostelPaymentsError) {
    console.error('Payment history page query failed:', settingsError?.message, studentsError?.message, paymentsError?.message, hostelPaymentsError?.message)
    throw new Error('Could not load meal payment information.')
  }

  const studentRows = (students ?? []) as Student[]
  const paymentRows = (payments ?? []) as unknown as Payment[]
  const hostelPaymentRows = (hostelPayments ?? []) as unknown as HostelFeePayment[]
  const totalRemaining = paymentRows.reduce((sum, payment) => sum + payment.credits_remaining, 0)
  const currentFee = settings?.monthly_fee == null ? null : Number(settings.monthly_fee)

  return (
    <DashboardShell>
      <div className="space-y-6">
        <header>
          <p className="text-sm text-muted-foreground">NITER Girls Hostel · Warden</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Payments & Receipts</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage meal subscriptions and separate hostel fees, keep payment records, and issue printable receipts.</p>
        </header>

        {params.error && errors[params.error] && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{errors[params.error]}</p>}
        {params.saved && successes[params.saved] && <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">{successes[params.saved]}</p>}

        <nav aria-label="Meal system navigation" className="flex flex-wrap gap-2 rounded-xl border bg-card p-2">
          <Link href="/dashboard/meals" className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Daily Meal Records</Link>
          <Link href="/dashboard/meals/reports" className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Monthly Report</Link>
          <Link href="/dashboard/payments" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Payments & Receipts</Link>
        </nav>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <a href="#payment-settings" className="block rounded-2xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"><p className="text-sm text-muted-foreground">Configured monthly fee</p><p className="mt-1 text-2xl font-semibold">{currentFee === null ? 'Not set' : `৳${currentFee.toLocaleString('en-BD')}`}</p><p className="mt-2 text-xs text-muted-foreground">View payment settings ↗</p></a>
          <a href="#payment-history" className="block rounded-xl border bg-card p-4 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"><p className="text-sm text-muted-foreground">Payments recorded</p><p className="mt-1 text-2xl font-semibold">{paymentRows.length}</p><p className="mt-2 text-xs text-muted-foreground">View payment history ↗</p></a>
          <a href="#payment-history" className="block rounded-xl border bg-card p-4 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"><p className="text-sm text-muted-foreground">Remaining credits in latest 100 meal payments</p><p className="mt-1 text-2xl font-semibold">{totalRemaining}</p><p className="mt-2 text-xs text-muted-foreground">View meal payment history ↗</p></a>
          <a href="#hostel-fee-history" className="block rounded-xl border bg-card p-4 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"><p className="text-sm text-muted-foreground">Hostel fee payments recorded</p><p className="mt-1 text-2xl font-semibold">{hostelPaymentRows.length}</p><p className="mt-2 text-xs text-muted-foreground">View hostel fee receipts ↗</p></a>
        </section>

        <section id="payment-settings" className="grid gap-6 lg:grid-cols-2">
          <form action={updateMealSettings} className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
            <div><h2 className="font-semibold">Meal plan settings</h2><p className="mt-1 text-sm text-muted-foreground">The fee is not pre-filled because the hostel's actual amount still needs confirmation.</p></div>
            <label className="grid gap-1.5 text-sm font-medium">Full monthly fee (৳)
              <input name="monthly_fee" type="number" min="0.01" step="0.01" required defaultValue={currentFee ?? ''} placeholder="Enter confirmed monthly fee" className="h-11 rounded-xl border bg-background px-3 font-normal transition-colors focus-visible:ring-2 focus-visible:ring-ring" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Carry-forward validity
              <select name="carry_forward_months" defaultValue={String(settings?.carry_forward_months ?? 1)} className="h-10 rounded-md border bg-background px-3 font-normal">
                <option value="0">No carry-forward</option><option value="1">One following month (temporary)</option><option value="2">Two following months</option><option value="3">Three following months</option>
              </select>
            </label>
            <p className="text-xs text-muted-foreground">Each full monthly payment grants 2 credits per calendar day: 60 for a 30-day month or 62 for a 31-day month. Credits are consumed oldest-expiring first.</p>
            <button className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Save meal settings</button>
          </form>

          <form action={recordMealPayment} className="space-y-4 rounded-xl border bg-card p-5">
            <div><h2 className="font-semibold">Record monthly payment</h2><p className="mt-1 text-sm text-muted-foreground">Only full monthly payments are accepted. One payment per student per month.</p></div>
            <label className="grid gap-1.5 text-sm font-medium">Student
              <select name="student_id" required defaultValue="" className="h-10 rounded-md border bg-background px-3 font-normal">
                <option value="" disabled>Select a student</option>
                {studentRows.map((student) => <option key={student.student_id} value={student.student_id}>{student.full_name} · {student.university_id}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Month covered
              <input name="covered_month" type="month" required defaultValue={monthNow()} className="h-10 rounded-md border bg-background px-3 font-normal" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Amount received (৳)
              <input name="amount_paid" type="number" min="0.01" step="0.01" required placeholder={currentFee === null ? 'Set monthly fee first' : String(currentFee)} disabled={currentFee === null} className="h-10 rounded-md border bg-background px-3 font-normal disabled:opacity-50" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Payment method
              <select name="payment_method" required defaultValue="Cash" className="h-10 rounded-md border bg-background px-3 font-normal"><option>Cash</option><option>Bank Transfer</option><option>bKash</option><option>Nagad</option><option>Other</option></select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Transaction reference <span className="font-normal text-muted-foreground">(optional)</span>
              <input name="transaction_reference" maxLength={120} className="h-10 rounded-md border bg-background px-3 font-normal" placeholder="Receipt / transaction ID" />
            </label>
            <p className="text-xs text-muted-foreground">{currentFee === null ? 'Save a monthly fee first.' : `Required full payment: ৳${currentFee.toLocaleString('en-BD')}`}</p>
            <button disabled={currentFee === null || studentRows.length === 0} className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">Record payment</button>
          </form>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-4"><h2 className="font-semibold">Record hostel fee payment</h2><p className="mt-1 text-sm text-muted-foreground">Record hostel rent, security deposits, utilities or another non-meal charge. This never adds meal credits.</p></div>
          <form action={recordHostelFeePayment} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <label className="grid gap-1.5 text-sm font-medium">Student
              <select name="student_id" required defaultValue="" className="h-10 rounded-md border bg-background px-3 font-normal"><option value="" disabled>Select a student</option>{studentRows.map((student) => <option key={student.student_id} value={student.student_id}>{student.full_name} · {student.university_id}</option>)}</select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Fee category
              <select name="fee_category" required defaultValue="Hostel Rent" className="h-10 rounded-md border bg-background px-3 font-normal"><option>Hostel Rent</option><option>Security Deposit</option><option>Utility</option><option>Other</option></select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Description
              <input name="description" required minLength={3} maxLength={250} placeholder="e.g. January hostel rent" className="h-10 rounded-md border bg-background px-3 font-normal" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Amount received (৳)
              <input name="amount_paid" type="number" min="0.01" step="0.01" required className="h-10 rounded-md border bg-background px-3 font-normal" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Payment method
              <select name="payment_method" required defaultValue="Cash" className="h-10 rounded-md border bg-background px-3 font-normal"><option>Cash</option><option>Bank Transfer</option><option>bKash</option><option>Nagad</option><option>Other</option></select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Transaction reference <span className="font-normal text-muted-foreground">(optional)</span>
              <input name="transaction_reference" maxLength={120} className="h-10 rounded-md border bg-background px-3 font-normal" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium sm:col-span-2 xl:col-span-3">Notes <span className="font-normal text-muted-foreground">(optional)</span>
              <input name="notes" maxLength={500} className="h-10 rounded-md border bg-background px-3 font-normal" />
            </label>
            <div className="sm:col-span-2 xl:col-span-3"><button disabled={studentRows.length === 0} className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">Record hostel fee & generate receipt</button></div>
          </form>
        </section>

        <section id="hostel-fee-history" className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b bg-muted/30 p-4"><h2 className="font-semibold">Hostel fee payment history</h2><p className="text-sm text-muted-foreground">Latest 200 non-meal payments. Each record has a unique receipt number.</p></div>
          {hostelPaymentRows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No hostel fee payments recorded yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Receipt</th><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Method</th><th className="px-4 py-3 font-medium">Paid at</th><th className="px-4 py-3 font-medium">Action</th></tr></thead><tbody className="divide-y">{hostelPaymentRows.map((payment) => { const student = one(payment.student); return <tr key={payment.payment_id}><td className="px-4 py-3 font-medium">{payment.receipt_number}</td><td className="px-4 py-3">{student?.full_name ?? 'Student unavailable'}<p className="text-xs text-muted-foreground">{student?.university_id ?? '—'}</p></td><td className="px-4 py-3">{payment.fee_category}<p className="text-xs text-muted-foreground">{payment.description}</p></td><td className="px-4 py-3 tabular-nums">৳{Number(payment.amount_paid).toLocaleString('en-BD')}</td><td className="px-4 py-3">{payment.payment_method}</td><td className="px-4 py-3">{dateTime(payment.paid_at)}</td><td className="px-4 py-3"><Link className="font-medium text-primary underline-offset-4 hover:underline" href={`/dashboard/payments/receipts/hostel/${payment.payment_id}`}>View receipt ↗</Link></td></tr> })}</tbody></table></div>}
        </section>

        <section id="payment-history" className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b bg-muted/30 p-4"><h2 className="font-semibold">Payment history</h2><p className="text-sm text-muted-foreground">Latest 100 monthly meal payments, including credits, payment method and receipt links.</p></div>
          {paymentRows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No meal payments recorded yet.</p> : <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Month covered</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Credits</th><th className="px-4 py-3 font-medium">Remaining</th><th className="px-4 py-3 font-medium">Paid at</th><th className="px-4 py-3 font-medium">Expires</th><th className="px-4 py-3 font-medium">Method</th><th className="px-4 py-3 font-medium">Receipt</th></tr></thead>
              <tbody className="divide-y">
                {paymentRows.map((payment) => {
                  const student = one(payment.student)
                  return <tr key={payment.payment_id}>
                    <td className="px-4 py-3"><p className="font-medium">{student?.full_name ?? 'Student unavailable'}</p><p className="text-xs text-muted-foreground">{student?.university_id ?? '—'}</p></td>
                    <td className="px-4 py-3">{monthLabel(payment.covered_month)}</td>
                    <td className="px-4 py-3 tabular-nums">৳{Number(payment.amount_paid).toLocaleString('en-BD')}</td>
                    <td className="px-4 py-3 tabular-nums">{payment.credits_granted}</td>
                    <td className="px-4 py-3 tabular-nums">{payment.credits_remaining}</td>
                    <td className="px-4 py-3">{dateTime(payment.paid_at)}</td>
                    <td className="px-4 py-3">{payment.expires_on}</td>
                    <td className="px-4 py-3">{payment.payment_method}</td>
                    <td className="px-4 py-3"><Link className="font-medium text-primary underline-offset-4 hover:underline" href={`/dashboard/payments/receipts/meal/${payment.payment_id}`}>View receipt ↗</Link></td>
                  </tr>
                })}
              </tbody>
            </table>
          </div>}
        </section>
      </div>
    </DashboardShell>
  )
}
