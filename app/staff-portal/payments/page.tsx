import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'My Salary History | NITER Girls Hostel' }

function monthLabel(value: string) {
  return new Intl.DateTimeFormat('en-BD', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value.slice(0, 7)}-01T12:00:00Z`))
}
function dateLabel(value: string) {
  return new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(new Date(value))
}

export default async function StaffPaymentsPage() {
  const user = await requireRole('staff')
  const supabase = await createClient()
  const { data: roleRecord } = await supabase.from('user_roles').select('university_id').eq('user_id', user.id).maybeSingle()
  if (!roleRecord?.university_id) notFound()
  const { data: member, error: memberError } = await supabase.from('staff').select('staff_id, staff_name, staff_code, role, sector').eq('staff_code', roleRecord.university_id).maybeSingle()
  if (memberError || !member) notFound()
  const { data: payments, error } = await supabase.from('staff_salary_payments').select('payment_id, receipt_number, salary_month, amount_paid, paid_at, payment_method, transaction_reference, notes').eq('staff_id', member.staff_id).order('salary_month', { ascending: false })
  if (error) {
    console.error('Staff salary history query failed:', error.message)
    throw new Error('Could not load your salary history.')
  }
  const rows = payments ?? []
  const totalPaid = rows.reduce((sum, payment) => sum + Number(payment.amount_paid), 0)

  return <main className="min-h-dvh bg-background px-4 py-8 sm:px-6"><div className="mx-auto max-w-4xl space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d8e5f0] bg-gradient-to-br from-[#edf5fc] via-white to-[#f5f9fd] p-5 shadow-sm sm:p-7">
      <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52718d]">Staff portal · Private records</p><h1 className="mt-2 text-2xl font-semibold text-[#173b5e] sm:text-3xl">My Salary History</h1><p className="mt-2 text-sm text-[#61778b]">{member.staff_name} · {member.staff_code}</p></div>
      <Link href="/staff-portal" className="rounded-lg border px-4 py-2 text-sm">Back to Staff Portal</Link>
    </header>
    <section className="grid gap-3 sm:grid-cols-2"><article className="rounded-2xl border bg-white p-5 shadow-sm"><p className="text-sm text-muted-foreground">Salary payments recorded</p><p className="mt-2 text-3xl font-semibold tabular-nums">{rows.length}</p></article><article className="rounded-2xl border bg-white p-5 shadow-sm"><p className="text-sm text-muted-foreground">Total recorded</p><p className="mt-2 text-3xl font-semibold tabular-nums">৳{totalPaid.toLocaleString('en-BD')}</p></article></section>
    <section className="overflow-hidden rounded-2xl border bg-white shadow-sm"><div className="border-b bg-[#f5f9fc] p-5"><h2 className="font-semibold">Payment records and receipts</h2><p className="text-sm text-muted-foreground">Only salary payments linked to your staff account are shown here.</p></div>
      {rows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No salary payments have been recorded for you yet. Contact the Warden if you think a record is missing.</p> : <div className="divide-y">{rows.map((payment) => <article key={payment.payment_id} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5"><div><p className="font-semibold">{monthLabel(payment.salary_month)}</p><p className="mt-1 text-sm text-muted-foreground">Paid {dateLabel(payment.paid_at)} · {payment.payment_method}</p><p className="mt-1 text-xs text-muted-foreground">{payment.receipt_number}{payment.transaction_reference ? ` · Ref: ${payment.transaction_reference}` : ''}</p></div><div className="text-right"><p className="font-semibold tabular-nums">৳{Number(payment.amount_paid).toLocaleString('en-BD')}</p><Link href={`/dashboard/payments/receipts/salary/${payment.payment_id}`} className="mt-2 inline-block text-sm font-medium text-primary hover:underline">View / print receipt ↗</Link></div></article>)}</div>}
    </section>
  </div></main>
}
