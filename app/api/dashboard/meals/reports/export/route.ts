import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

function dhakaMonth() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit' }).format(new Date())
}
function csvCell(value: string | number) {
  let text = String(value ?? '')
  if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export async function GET(request: NextRequest) {
  await requireRole('admin')
  const requestedMonth = request.nextUrl.searchParams.get('month') ?? ''
  const month = /^\d{4}-\d{2}$/.test(requestedMonth) &&
    !Number.isNaN(Date.parse(`${requestedMonth}-01T00:00:00Z`))
    ? requestedMonth
    : dhakaMonth()
  const [year, monthNumber] = month.split('-').map(Number)
  const start = `${month}-01`
  const end = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10)
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  const currentMonth = dhakaMonth()
  const supabase = await createClient()

  const [
    { data: students, error: studentsError },
    { data: collections, error: collectionsError },
    { data: payments, error: paymentsError },
    { data: activePayments, error: activePaymentsError },
  ] = await Promise.all([
    supabase.from('students').select('student_id, university_id, full_name').order('university_id'),
    supabase.from('meal_collections').select('student_id, meal_type').gte('meal_date', start).lte('meal_date', end),
    supabase.from('meal_payments').select('student_id, amount_paid').eq('covered_month', start),
    supabase.from('meal_payments').select('student_id, credits_remaining').lte('covered_month', `${currentMonth}-01`).gte('expires_on', today),
  ])

  if (studentsError || collectionsError || paymentsError || activePaymentsError) {
    console.error('Meal report export failed:', studentsError?.message, collectionsError?.message, paymentsError?.message, activePaymentsError?.message)
    return NextResponse.json({ error: 'Could not generate the report.' }, { status: 500 })
  }

  const counts = new Map<number, { lunch: number; dinner: number }>()
  for (const row of collections ?? []) {
    const value = counts.get(row.student_id) ?? { lunch: 0, dinner: 0 }
    if (row.meal_type === 'Lunch') value.lunch += 1
    if (row.meal_type === 'Dinner') value.dinner += 1
    counts.set(row.student_id, value)
  }
  const paid = new Set((payments ?? []).map((row) => row.student_id))
  const credits = new Map<number, number>()
  for (const row of activePayments ?? []) credits.set(row.student_id, (credits.get(row.student_id) ?? 0) + row.credits_remaining)

  const rows = [
    ['Monthly Meal Report', month],
    ['University ID', 'Student Name', 'Lunch Collected', 'Dinner Collected', 'Total Meals', 'Payment Status', 'Current Remaining Credits'],
    ...(students ?? []).map((student) => {
      const count = counts.get(student.student_id) ?? { lunch: 0, dinner: 0 }
      return [student.university_id, student.full_name, count.lunch, count.dinner, count.lunch + count.dinner, paid.has(student.student_id) ? 'Paid' : 'Unpaid', credits.get(student.student_id) ?? 0]
    }),
    [],
    ['Summary', 'Value'],
    ['Lunches collected', (collections ?? []).filter((row) => row.meal_type === 'Lunch').length],
    ['Dinners collected', (collections ?? []).filter((row) => row.meal_type === 'Dinner').length],
    ['Total meals collected', (collections ?? []).length],
    ['Payments received (BDT)', (payments ?? []).reduce((sum, row) => sum + Number(row.amount_paid), 0)],
    ['Students paid', paid.size],
    ['Students unpaid', Math.max(0, (students ?? []).length - paid.size)],
  ]
  const csv = '\uFEFF' + rows.map((row) => row.map((cell) => csvCell(cell ?? '')).join(',')).join('\r\n')
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="niter-meal-report-${month}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
