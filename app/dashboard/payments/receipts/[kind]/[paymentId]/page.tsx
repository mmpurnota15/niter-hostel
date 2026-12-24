import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { PrintReceiptButton } from '@/components/dashboard/print-receipt-button'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

type Person = { full_name: string; university_id: string; room: { room_number: string } | { room_number: string }[] | null }
type StaffMember = { staff_name: string; staff_code: string; role: string; sector: string }
type Payment = {
  payment_id: number; amount_paid: number; paid_at: string; payment_method: string
  transaction_reference: string | null; covered_month?: string; credits_granted?: number
  credits_remaining?: number; expires_on?: string; receipt_number?: string
  fee_category?: string; description?: string; notes?: string | null
  salary_month?: string; student?: Person | Person[] | null; staff?: StaffMember | StaffMember[] | null
}
function one<T>(value: T | T[] | null | undefined): T | null { return Array.isArray(value) ? value[0] ?? null : value ?? null }
function dateTime(value: string) { return new Intl.DateTimeFormat('en-BD', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(new Date(value)) }
function monthLabel(value: string) { return new Intl.DateTimeFormat('en-BD', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value.slice(0, 7)}-01T12:00:00Z`)) }

export default async function PaymentReceiptPage({ params }: { params: Promise<{ kind: string; paymentId: string }> }) {
  const { kind, paymentId: rawId } = await params
  const paymentId = Number(rawId)
  if (!['meal', 'hostel', 'salary'].includes(kind) || !Number.isSafeInteger(paymentId) || paymentId < 1) notFound()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: roleRecord } = await supabase.from('user_roles').select('role, university_id').eq('user_id', user.id).maybeSingle()
  if (!roleRecord || !['admin', 'student', 'staff'].includes(roleRecord.role)) redirect('/login')

  let ownPersonId: number | null = null
  if (roleRecord.role === 'student') {
    if (kind === 'salary' || !roleRecord.university_id) notFound()
    const { data: student } = await supabase.from('students').select('student_id').eq('university_id', roleRecord.university_id).maybeSingle()
    if (!student) notFound()
    ownPersonId = student.student_id
  }
  if (roleRecord.role === 'staff') {
    if (kind !== 'salary' || !roleRecord.university_id) notFound()
    const { data: member } = await supabase.from('staff').select('staff_id').eq('staff_code', roleRecord.university_id).maybeSingle()
    if (!member) notFound()
    ownPersonId = member.staff_id
  }
  if (roleRecord.role === 'admin' && kind === 'salary') {
    // Admins may view any salary receipt.
  }

  let payment: Payment | null = null
  if (kind === 'salary') {
    let query = supabase.from('staff_salary_payments').select('payment_id, amount_paid, paid_at, payment_method, transaction_reference, notes, receipt_number, salary_month, staff:staff(staff_name, staff_code, role, sector)').eq('payment_id', paymentId)
    if (ownPersonId !== null) query = query.eq('staff_id', ownPersonId)
    const { data } = await query.maybeSingle()
    payment = data as unknown as Payment | null
  } else {
    let query = kind === 'meal'
      ? supabase.from('meal_payments').select('payment_id, student_id, amount_paid, paid_at, payment_method, transaction_reference, covered_month, credits_granted, credits_remaining, expires_on, student:students(full_name, university_id, room:rooms(room_number))').eq('payment_id', paymentId)
      : supabase.from('hostel_fee_payments').select('payment_id, student_id, amount_paid, paid_at, payment_method, transaction_reference, receipt_number, fee_category, description, notes, student:students(full_name, university_id, room:rooms(room_number))').eq('payment_id', paymentId)
    if (ownPersonId !== null) query = query.eq('student_id', ownPersonId)
    const { data } = await query.maybeSingle()
    payment = data as unknown as Payment | null
  }
  if (!payment) notFound()

  const student = one(payment.student)
  const member = one(payment.staff)
  if (kind !== 'salary' && !student) notFound()
  if (kind === 'salary' && !member) notFound()
  const room = one(student?.room)
  const receiptNumber = payment.receipt_number ?? `MEAL-${String(payment.payment_id).padStart(8, '0')}`
  const categoryLabel = kind === 'meal' ? 'Meal Payment' : kind === 'hostel' ? 'Hostel Fee Payment' : 'Staff Salary Payment'
  const personName = kind === 'salary' ? member?.staff_name : student?.full_name
  const personCode = kind === 'salary' ? member?.staff_code : student?.university_id
  const details = kind === 'meal' ? monthLabel(payment.covered_month ?? '') : kind === 'hostel' ? payment.description : monthLabel(payment.salary_month ?? '')
  const itemName = kind === 'meal' ? 'Monthly meal subscription' : kind === 'hostel' ? payment.fee_category : 'Monthly staff salary'

  const content = <div className="mx-auto max-w-3xl space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 print:hidden"><Link href={roleRecord.role === 'admin' ? '/dashboard/payments' : roleRecord.role === 'staff' ? '/staff-portal/payments' : '/student-portal/meals'} className="text-sm font-medium text-primary hover:underline">← Back to payment history</Link><PrintReceiptButton /></div>
    <article className="payment-receipt-print-root rounded-2xl border border-[#d8e5f0] bg-white p-6 shadow-sm sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
      <header className="border-b-2 border-[#173b5e] pb-6 text-center"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#52718d]">NITER</p><h1 className="mt-1 text-2xl font-bold text-[#173b5e]">Girls Hostel</h1><p className="mt-2 text-sm text-slate-500">Official Payment Receipt</p><span className="mt-4 inline-flex rounded-full bg-[#edf5fc] px-3 py-1 text-xs font-semibold text-[#245b86]">{categoryLabel}</span></header>
      <div className="mt-6 flex flex-wrap justify-between gap-4 text-sm"><div><p className="text-xs uppercase tracking-wide text-slate-500">Receipt number</p><p className="mt-1 font-semibold text-[#173b5e]">{receiptNumber}</p></div><div className="sm:text-right"><p className="text-xs uppercase tracking-wide text-slate-500">Payment date</p><p className="mt-1 font-medium">{dateTime(payment.paid_at)}</p></div></div>
      <section className="mt-7 rounded-xl bg-[#f5f8fb] p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{kind === 'salary' ? 'Paid to' : 'Received from'}</p><h2 className="mt-1 text-lg font-semibold text-[#173b5e]">{personName}</h2><p className="mt-1 text-sm text-slate-600">{kind === 'salary' ? 'Staff code' : 'University ID'}: {personCode}{kind !== 'salary' ? ` · Room: ${room?.room_number ?? 'Not assigned'}` : ` · ${member?.role} · ${member?.sector}`}</p></section>
      <section className="mt-7"><div className="grid grid-cols-[1fr_auto] gap-3 border-b pb-3 text-xs font-semibold uppercase tracking-wide text-slate-500"><span>Payment details</span><span>Amount</span></div><div className="grid grid-cols-[1fr_auto] gap-3 border-b py-4 text-sm"><div><p className="font-semibold text-slate-800">{itemName}</p><p className="mt-1 text-slate-500">{details}</p></div><p className="font-semibold tabular-nums">৳{Number(payment.amount_paid).toLocaleString('en-BD')}</p></div><div className="flex items-center justify-between py-4"><span className="font-semibold">Total {kind === 'salary' ? 'paid' : 'received'}</span><span className="text-2xl font-bold text-[#173b5e] tabular-nums">৳{Number(payment.amount_paid).toLocaleString('en-BD')}</span></div></section>
      <section className="mt-3 grid gap-4 border-t pt-5 text-sm sm:grid-cols-2"><div><p className="text-xs text-slate-500">Payment method</p><p className="mt-1 font-medium">{payment.payment_method}</p></div><div><p className="text-xs text-slate-500">Transaction reference</p><p className="mt-1 font-medium">{payment.transaction_reference || '—'}</p></div>
        {kind === 'meal' && <><div><p className="text-xs text-slate-500">Meal credits granted</p><p className="mt-1 font-medium">{payment.credits_granted}</p></div><div><p className="text-xs text-slate-500">Credits remaining at issue</p><p className="mt-1 font-medium">{payment.credits_remaining}</p></div><div><p className="text-xs text-slate-500">Credits expire on</p><p className="mt-1 font-medium">{payment.expires_on}</p></div></>}
        {payment.notes && <div className="sm:col-span-2"><p className="text-xs text-slate-500">Notes</p><p className="mt-1 font-medium">{payment.notes}</p></div>}
      </section>
      <footer className="mt-10 border-t pt-5 text-center text-xs leading-5 text-slate-500"><p>This receipt confirms that the payment shown above was recorded by NITER Girls Hostel.</p><p className="mt-1">Please keep this receipt for your records.</p></footer>
    </article>
  </div>
  return roleRecord.role === 'admin' ? <DashboardShell>{content}</DashboardShell> : <main className="min-h-dvh bg-background px-4 py-8 sm:px-6">{content}</main>
}
