import type { Metadata } from 'next'
import Link from 'next/link'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { CreditCard, Receipt, Wallet, Utensils, Users } from 'lucide-react'
import { recordHostelFeePayment, recordMealPayment, recordStaffSalaryPayment, updateMealSettings } from './actions'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Payments & Receipts | NITER Girls Hostel' }

type Student = { student_id: number; university_id: string; full_name: string }
type StaffMember = { staff_id: number; staff_code: string; staff_name: string; salary: number | null }
type SalaryPayment = { payment_id: number; receipt_number: string; staff_id: number; salary_month: string; amount_paid: number; paid_at: string; payment_method: string; transaction_reference: string | null; notes: string | null; staff: StaffMember | StaffMember[] | null }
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
  'salary-invalid': 'Check the staff member, salary month, amount and payment method.',
  'salary-duplicate': 'A salary payment is already recorded for this staff member and month.',
  staff: 'The selected staff member could not be found.',
}
const successes: Record<string, string> = {
  settings: 'Meal payment settings updated.',
  payment: 'Monthly payment recorded and meal credits added.',
  'hostel-payment': 'Hostel fee payment recorded. Its receipt is ready in the history below.',
  salary: 'Staff salary payment recorded. The receipt is available in salary history.',
}

export default async function MealPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>
}) {
  await requireRole('admin')
  const params = await searchParams
  const supabase = await createClient()
  const [{ data: settings, error: settingsError }, { data: students, error: studentsError }, { data: payments, error: paymentsError }, { data: hostelPayments, error: hostelPaymentsError }, { data: staff, error: staffError }, { data: salaryPayments, error: salaryPaymentsError }] = await Promise.all([
    supabase.from('meal_payment_settings').select('monthly_fee, carry_forward_months').eq('settings_id', true).maybeSingle(),
    supabase.from('students').select('student_id, university_id, full_name').order('university_id'),
    supabase.from('meal_payments').select('payment_id, student_id, covered_month, amount_paid, credits_granted, credits_remaining, paid_at, expires_on, payment_method, transaction_reference, student:students(full_name, university_id)').order('paid_at', { ascending: false }).limit(100),
    supabase.from('hostel_fee_payments').select('payment_id, receipt_number, student_id, fee_category, description, amount_paid, payment_method, transaction_reference, paid_at, notes, student:students(full_name, university_id)').order('paid_at', { ascending: false }).limit(200),
    supabase.from('staff').select('staff_id, staff_code, staff_name, salary').order('staff_name'),
    supabase.from('staff_salary_payments').select('payment_id, receipt_number, staff_id, salary_month, amount_paid, paid_at, payment_method, transaction_reference, notes, staff:staff(staff_id, staff_code, staff_name, salary)').order('salary_month', { ascending: false }).limit(200),
  ])
  if (settingsError || studentsError || paymentsError || hostelPaymentsError || staffError || salaryPaymentsError) {
    console.error('Payment history page query failed:', settingsError?.message, studentsError?.message, paymentsError?.message, hostelPaymentsError?.message)
    throw new Error('Could not load meal payment information.')
  }

  const studentRows = (students ?? []) as Student[]
  const paymentRows = (payments ?? []) as unknown as Payment[]
  const hostelPaymentRows = (hostelPayments ?? []) as unknown as HostelFeePayment[]
  const staffRows = (staff ?? []) as StaffMember[]
  const salaryPaymentRows = (salaryPayments ?? []) as unknown as SalaryPayment[]
  const totalRemaining = paymentRows.reduce((sum, payment) => sum + payment.credits_remaining, 0)
  const currentFee = settings?.monthly_fee == null ? null : Number(settings.monthly_fee)

  return (
    <DashboardShell>
      <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
        <header className="relative overflow-hidden rounded-3xl border border-[#d5e3ef] bg-gradient-to-br from-[#eaf3fb] via-white to-[#f4f8fc] p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full bg-[#d7e8f6]/70 blur-2xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#55738e]">NITER Girls Hostel · Warden workspace</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#173b5e] sm:text-4xl">Payments & Receipts</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#61778b]">Manage three separate financial records: hostel fees, meal subscriptions, and staff salaries. Each has its own history and printable receipts.</p>
            </div>
            <div className="flex size-16 items-center justify-center rounded-2xl border border-white/80 bg-white/80 text-[#245b86] shadow-sm"><Receipt className="size-8" /></div>
          </div>
          <div className="relative mt-5 flex flex-wrap gap-2 text-xs font-medium text-[#476781]"><span className="rounded-full border border-[#d6e5f1] bg-white/80 px-3 py-1.5">Meal credits tracked separately</span><span className="rounded-full border border-[#d6e5f1] bg-white/80 px-3 py-1.5">Printable receipts</span><span className="rounded-full border border-[#d6e5f1] bg-white/80 px-3 py-1.5">Manual payment records</span></div>
        </header>

        {params.error && errors[params.error] && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{errors[params.error]}</p>}
        {params.saved && successes[params.saved] && <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">{successes[params.saved]}</p>}

        <nav aria-label="Financial sections" className="grid gap-2 rounded-2xl border border-[#dce7f0] bg-white p-2 sm:grid-cols-3"><a href="#hostel-fees" className="rounded-xl px-4 py-3 text-sm font-semibold text-[#245b86] hover:bg-[#edf5fc]">Hostel Fees</a><a href="#meal-payments" className="rounded-xl px-4 py-3 text-sm font-semibold text-[#245b86] hover:bg-[#edf5fc]">Meal Payments</a><a href="#staff-salaries" className="rounded-xl px-4 py-3 text-sm font-semibold text-[#245b86] hover:bg-[#edf5fc]">Staff Salaries</a></nav>

        <section aria-label="Payment overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <a href="#payment-settings" className="group block rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#8fb5d4] hover:shadow-md"><div className="flex items-center justify-between"><p className="text-sm font-medium text-[#61778b]">Monthly meal fee</p><span className="rounded-xl bg-[#edf5fc] p-2 text-[#245b86]"><Wallet className="size-5" /></span></div><p className="mt-3 text-2xl font-bold tabular-nums text-[#173b5e]">{currentFee === null ? 'Not set' : `৳${currentFee.toLocaleString('en-BD')}`}</p><p className="mt-2 text-xs text-[#71869a] group-hover:text-[#245b86]">Manage meal settings ↗</p></a>
          <a href="#payment-history" className="group block rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#8fb5d4] hover:shadow-md"><div className="flex items-center justify-between"><p className="text-sm font-medium text-[#61778b]">Meal payments</p><span className="rounded-xl bg-[#edf5fc] p-2 text-[#245b86]"><CreditCard className="size-5" /></span></div><p className="mt-3 text-2xl font-bold tabular-nums text-[#173b5e]">{paymentRows.length}</p><p className="mt-2 text-xs text-[#71869a] group-hover:text-[#245b86]">View meal payment history ↗</p></a>
          <a href="#payment-history" className="group block rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#8fb5d4] hover:shadow-md"><div className="flex items-center justify-between"><p className="text-sm font-medium text-[#61778b]">Remaining meal credits*</p><span className="rounded-xl bg-[#edf5fc] p-2 text-[#245b86]"><Utensils className="size-5" /></span></div><p className="mt-3 text-2xl font-bold tabular-nums text-[#173b5e]">{totalRemaining}</p><p className="mt-2 text-xs text-[#71869a] group-hover:text-[#245b86]">See credit balances ↗</p></a>
          <a href="#hostel-fee-history" className="group block rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#8fb5d4] hover:shadow-md"><div className="flex items-center justify-between"><p className="text-sm font-medium text-[#61778b]">Hostel fee records</p><span className="rounded-xl bg-[#edf5fc] p-2 text-[#245b86]"><Receipt className="size-5" /></span></div><p className="mt-3 text-2xl font-bold tabular-nums text-[#173b5e]">{hostelPaymentRows.length}</p><p className="mt-2 text-xs text-[#71869a] group-hover:text-[#245b86]">View hostel fee receipts ↗</p></a>
        <a href="#staff-salaries" className="group block rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#8fb5d4] hover:shadow-md"><div className="flex items-center justify-between"><p className="text-sm font-medium text-[#61778b]">Staff salary records</p><span className="rounded-xl bg-[#edf5fc] p-2 text-[#245b86]"><Users className="size-5" /></span></div><p className="mt-3 text-2xl font-bold tabular-nums text-[#173b5e]">{salaryPaymentRows.length}</p><p className="mt-2 text-xs text-[#71869a] group-hover:text-[#245b86]">View salary history ↗</p></a></section>
        <p className="-mt-4 text-xs text-muted-foreground">* Credit total reflects the latest 100 meal payment records shown below.</p>

        <section id="meal-payments" className="scroll-mt-6 space-y-2"><div><h2 className="text-xl font-semibold text-[#173b5e]">Meal Payments</h2><p className="text-sm text-muted-foreground">Monthly meal subscriptions and credit settings.</p></div></section>
        <section id="payment-settings" className="grid scroll-mt-6 gap-5 xl:grid-cols-2">
          <form action={updateMealSettings} className="space-y-5 rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm sm:p-6">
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

          <form action={recordMealPayment} className="space-y-4 rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm sm:p-6">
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

        <section id="hostel-fees" className="scroll-mt-6 space-y-2"><div><h2 className="text-xl font-semibold text-[#173b5e]">Hostel Fees</h2><p className="text-sm text-muted-foreground">Rent, deposits, utilities and other non-meal charges.</p></div></section>
        <section className="rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm sm:p-6">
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




        <section id="hostel-fee-history" className="scroll-mt-6 overflow-hidden rounded-2xl border border-[#dce7f0] bg-white shadow-sm">
          <div className="border-b border-[#e5edf4] bg-[#f5f9fc] p-5"><h2 className="font-semibold">Hostel fee payment history</h2><p className="text-sm text-muted-foreground">Latest 200 non-meal payments. Each record has a unique receipt number.</p></div>
          {hostelPaymentRows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No hostel fee payments recorded yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Receipt</th><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Method</th><th className="px-4 py-3 font-medium">Paid at</th><th className="px-4 py-3 font-medium">Action</th></tr></thead><tbody className="divide-y divide-[#e8eef4]">{hostelPaymentRows.map((payment) => { const student = one(payment.student); return <tr key={payment.payment_id} className="transition-colors hover:bg-[#f7fafd]"><td className="px-4 py-3 font-semibold text-[#245b86]">{payment.receipt_number}</td><td className="px-4 py-3">{student?.full_name ?? 'Student unavailable'}<p className="text-xs text-muted-foreground">{student?.university_id ?? '—'}</p></td><td className="px-4 py-3">{payment.fee_category}<p className="text-xs text-muted-foreground">{payment.description}</p></td><td className="px-4 py-3 tabular-nums">৳{Number(payment.amount_paid).toLocaleString('en-BD')}</td><td className="px-4 py-3">{payment.payment_method}</td><td className="px-4 py-3">{dateTime(payment.paid_at)}</td><td className="px-4 py-3"><Link className="font-medium text-primary underline-offset-4 hover:underline" href={`/dashboard/payments/receipts/hostel/${payment.payment_id}`}>View receipt ↗</Link></td></tr> })}</tbody></table></div>}
        </section>

        <section id="staff-salaries" className="scroll-mt-6 space-y-5">
          <div><h2 className="text-xl font-semibold text-[#173b5e]">Staff Salaries</h2><p className="text-sm text-muted-foreground">Record monthly salary payments and keep an individual receipt for every staff member.</p></div>
          <form action={recordStaffSalaryPayment} className="grid gap-4 rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm sm:grid-cols-2 xl:grid-cols-3">
            <label className="grid gap-1.5 text-sm font-medium">Staff member<select name="staff_id" required defaultValue="" className="h-10 rounded-md border bg-background px-3 font-normal"><option value="" disabled>Select staff member</option>{staffRows.map((member) => <option key={member.staff_id} value={member.staff_id}>{member.staff_name} · {member.staff_code}</option>)}</select></label>
            <label className="grid gap-1.5 text-sm font-medium">Salary month<input name="salary_month" type="month" required defaultValue={monthNow()} className="h-10 rounded-md border bg-background px-3 font-normal" /></label>
            <label className="grid gap-1.5 text-sm font-medium">Amount paid (৳)<input name="amount_paid" type="number" min="0.01" step="0.01" required placeholder="Enter actual amount paid" className="h-10 rounded-md border bg-background px-3 font-normal" /></label>
            <label className="grid gap-1.5 text-sm font-medium">Payment method<select name="payment_method" required defaultValue="Cash" className="h-10 rounded-md border bg-background px-3 font-normal"><option>Cash</option><option>Bank Transfer</option><option>bKash</option><option>Nagad</option><option>Other</option></select></label>
            <label className="grid gap-1.5 text-sm font-medium">Transaction reference (optional)<input name="transaction_reference" maxLength={120} className="h-10 rounded-md border bg-background px-3 font-normal" /></label>
            <label className="grid gap-1.5 text-sm font-medium">Notes (optional)<input name="notes" maxLength={500} className="h-10 rounded-md border bg-background px-3 font-normal" /></label>
            <div className="sm:col-span-2 xl:col-span-3"><button disabled={staffRows.length === 0} className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">Record salary & generate receipt</button></div>
            <p className="sm:col-span-2 xl:col-span-3 text-xs text-muted-foreground">Enter the actual amount paid. One salary record per staff member per month is allowed.</p>
          </form>
          <section className="overflow-hidden rounded-2xl border border-[#dce7f0] bg-white shadow-sm">
            <div className="border-b border-[#e5edf4] bg-[#f5f9fc] p-5"><h3 className="font-semibold">Staff salary history</h3><p className="text-sm text-muted-foreground">Latest 200 records with printable receipts.</p></div>
            {salaryPaymentRows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No staff salaries have been recorded yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Receipt</th><th className="px-4 py-3 font-medium">Staff member</th><th className="px-4 py-3 font-medium">Month</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Method</th><th className="px-4 py-3 font-medium">Paid at</th><th className="px-4 py-3 font-medium">Receipt</th></tr></thead><tbody className="divide-y divide-[#e8eef4]">{salaryPaymentRows.map((payment) => { const member = one(payment.staff); return <tr key={payment.payment_id} className="hover:bg-[#f7fafd]"><td className="px-4 py-3 font-semibold text-[#245b86]">{payment.receipt_number}</td><td className="px-4 py-3">{member?.staff_name ?? 'Staff unavailable'}<p className="text-xs text-muted-foreground">{member?.staff_code ?? '—'}</p></td><td className="px-4 py-3">{monthLabel(payment.salary_month)}</td><td className="px-4 py-3 tabular-nums">৳{Number(payment.amount_paid).toLocaleString('en-BD')}</td><td className="px-4 py-3">{payment.payment_method}</td><td className="px-4 py-3">{dateTime(payment.paid_at)}</td><td className="px-4 py-3"><Link className="font-medium text-primary hover:underline" href={`/dashboard/payments/receipts/salary/${payment.payment_id}`}>View receipt ↗</Link></td></tr> })}</tbody></table></div>}
          </section>
        </section>

        <section id="payment-history" className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b border-[#e5edf4] bg-[#f5f9fc] p-5"><h2 className="font-semibold">Payment history</h2><p className="text-sm text-muted-foreground">Latest 100 monthly meal payments, including credits, payment method and receipt links.</p></div>
          {paymentRows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No meal payments recorded yet.</p> : <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Month covered</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Credits</th><th className="px-4 py-3 font-medium">Remaining</th><th className="px-4 py-3 font-medium">Paid at</th><th className="px-4 py-3 font-medium">Expires</th><th className="px-4 py-3 font-medium">Method</th><th className="px-4 py-3 font-medium">Receipt</th></tr></thead>
              <tbody className="divide-y">
                {paymentRows.map((payment) => {
                  const student = one(payment.student)
                  return <tr key={payment.payment_id} className="transition-colors hover:bg-[#f7fafd]">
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
