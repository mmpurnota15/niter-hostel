import type { Metadata } from 'next'
import Link from 'next/link'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { MealQrPanel } from '@/components/student/meal-qr-panel'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'My Meals | NITER Girls Hostel' }

type Collection = {
  collection_id: number
  meal_date: string
  meal_type: 'Lunch' | 'Dinner'
  collected_at: string
}
type Payment = {
  payment_id: number
  covered_month: string
  amount_paid: number
  credits_granted: number
  credits_remaining: number
  paid_at: string
  expires_on: string
  payment_method: string
  transaction_reference: string | null
}
type HostelFeePayment = {
  payment_id: number
  receipt_number: string
  fee_category: string
  description: string
  amount_paid: number
  payment_method: string
  transaction_reference: string | null
  paid_at: string
}

function dhakaDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function monthLabel(value: string) {
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value.slice(0, 7)}-01T12:00:00Z`))
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T12:00:00+06:00`))
}

function timeLabel(value: string) {
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: 'Asia/Dhaka',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

export default async function StudentMealsPage() {
  const user = await requireRole('student')
  const supabase = await createClient()

  const { data: roleRecord, error: roleError } = await supabase
    .from('user_roles')
    .select('university_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (roleError || !roleRecord?.university_id) {
    throw new Error('Your student account is not linked to a University ID.')
  }

  const { data: student, error: studentError } = await supabase
    .from('students')
    .select('student_id, full_name, university_id')
    .eq('university_id', roleRecord.university_id)
    .maybeSingle()

  if (studentError || !student) {
    throw new Error('Your student profile could not be found.')
  }

  const [{ data: collections, error: collectionsError }, { data: payments, error: paymentsError }, { data: hostelPayments, error: hostelPaymentsError }] = await Promise.all([
    supabase
      .from('meal_collections')
      .select('collection_id, meal_date, meal_type, collected_at')
      .eq('student_id', student.student_id)
      .order('meal_date', { ascending: false })
      .order('collected_at', { ascending: false })
      .limit(60),
    supabase
      .from('meal_payments')
      .select('payment_id, covered_month, amount_paid, credits_granted, credits_remaining, paid_at, expires_on, payment_method, transaction_reference')
      .eq('student_id', student.student_id)
      .order('covered_month', { ascending: false }),
    supabase.from('hostel_fee_payments').select('payment_id, receipt_number, fee_category, description, amount_paid, payment_method, transaction_reference, paid_at').eq('student_id', student.student_id).order('paid_at', { ascending: false }).limit(100),
  ])

  if (collectionsError || paymentsError || hostelPaymentsError) {
    console.error('Student payment and meal data query failed:', collectionsError?.message, paymentsError?.message, hostelPaymentsError?.message)
    throw new Error('Could not load your meal information.')
  }

  const records = (collections ?? []) as Collection[]
  const paymentRecords = (payments ?? []) as Payment[]
  const hostelFeeRecords = (hostelPayments ?? []) as HostelFeePayment[]
  const today = dhakaDate()
  const todayRecords = records.filter((record) => record.meal_date === today)
  const lunchCollected = todayRecords.some((record) => record.meal_type === 'Lunch')
  const dinnerCollected = todayRecords.some((record) => record.meal_type === 'Dinner')
  const currentMonth = `${today.slice(0, 7)}-01`
  const currentMonthPaid = paymentRecords.some((payment) => payment.covered_month === currentMonth)
  const availableCredits = paymentRecords
    .filter((payment) => payment.covered_month <= currentMonth && payment.expires_on >= today)
    .reduce((sum, payment) => sum + payment.credits_remaining, 0)

  return (
    <main className="min-h-dvh bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-7">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#d8e5f0] bg-gradient-to-br from-[#edf5fc] via-white to-[#f5f9fd] p-5 shadow-sm sm:p-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52718d]">NITER Girls Hostel · Student portal</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#173b5e] sm:text-3xl">My Meals</h1>
            <p className="mt-2 text-sm text-[#61778b]">{student.full_name} · {student.university_id}</p>
          </div>
          <Link href="/student-portal" className="rounded-lg border px-4 py-2 text-sm">Back to Student Portal</Link>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Today's Lunch</p>
            <p className="mt-2 text-xl font-semibold">{lunchCollected ? 'Collected' : 'Not collected'}</p>
            <p className="mt-1 text-xs text-muted-foreground">{today}</p>
          </article>
          <article className="rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Today's Dinner</p>
            <p className="mt-2 text-xl font-semibold">{dinnerCollected ? 'Collected' : 'Not collected'}</p>
            <p className="mt-1 text-xs text-muted-foreground">{today}</p>
          </article>
        </section>

        <MealQrPanel lunchAvailable={!lunchCollected} dinnerAvailable={!dinnerCollected} hasCredits={availableCredits > 0} />

        <section className="space-y-4 rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm">
          <div>
            <h2 className="font-semibold">Meal balance and payment status</h2>
            <p className="mt-1 text-sm text-muted-foreground">Credits remaining from paid months, including eligible carry-forward credits.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
              <p className="text-sm text-muted-foreground">Available meal credits</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums">{availableCredits}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/35 p-4">
              <p className="text-sm text-muted-foreground">This month's payment</p>
              <p className="mt-1 text-lg font-semibold">{currentMonthPaid ? 'Recorded' : 'Not recorded'}</p>
              <p className="mt-1 text-xs text-muted-foreground">{monthLabel(currentMonth)}</p>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Payment history</h3>
            {paymentRecords.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No monthly payments have been recorded for your account yet.</p>
            ) : (
              <div className="mt-3 divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70">
                {paymentRecords.map((payment) => (
                  <div key={payment.payment_id} className="flex flex-wrap items-center justify-between gap-3 p-3 text-sm">
                    <div>
                      <p className="font-medium">{monthLabel(payment.covered_month)}</p>
                      <p className="text-xs text-muted-foreground">Paid {dateLabel(payment.paid_at.slice(0, 10))} · {payment.payment_method} · Expires {dateLabel(payment.expires_on)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">৳{Number(payment.amount_paid).toLocaleString('en-BD')}</p>
                      <p className="text-xs text-muted-foreground">{payment.credits_remaining} / {payment.credits_granted} credits left</p><Link href={'/dashboard/payments/receipts/meal/' + payment.payment_id} className="mt-1 inline-block text-xs font-medium text-primary hover:underline">View receipt ↗</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#dce7f0] bg-white shadow-sm">
          <div className="border-b border-[#e5edf4] bg-[#f6f9fc] p-5"><h2 className="font-semibold">Hostel fee payment history</h2><p className="text-sm text-muted-foreground">Rent, security deposits, utilities and other non-meal payments.</p></div>
          {hostelFeeRecords.length === 0 ? <p className="p-6 text-sm text-muted-foreground">No hostel fee payments have been recorded for your account yet.</p> : <div className="divide-y divide-border/70">{hostelFeeRecords.map((payment) => <div key={payment.payment_id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-medium">{payment.fee_category} · ৳{Number(payment.amount_paid).toLocaleString('en-BD')}</p><p className="text-xs text-muted-foreground">{payment.description} · {dateLabel(payment.paid_at.slice(0, 10))} · {payment.payment_method}</p><p className="text-xs text-muted-foreground">{payment.receipt_number}</p></div><Link href={'/dashboard/payments/receipts/hostel/' + payment.payment_id} className="text-sm font-medium text-primary hover:underline">View receipt ↗</Link></div>)}</div>}
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#dce7f0] bg-white shadow-sm">
          <div className="border-b border-[#e5edf4] bg-[#f6f9fc] p-5">
            <h2 className="font-semibold">Recent meal history</h2>
            <p className="text-sm text-muted-foreground">The latest 60 recorded meal collections.</p>
          </div>
          {records.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No meals have been recorded for your account yet.</p>
          ) : (
            <div className="divide-y divide-border/70">
              {records.map((record) => (
                <article key={record.collection_id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-secondary/25 sm:px-5">
                  <div>
                    <p className="font-medium">{record.meal_type}</p>
                    <p className="text-sm text-muted-foreground">{dateLabel(record.meal_date)}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800">Collected</span>
                    <p className="mt-1 text-xs text-muted-foreground">{timeLabel(record.collected_at)}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
