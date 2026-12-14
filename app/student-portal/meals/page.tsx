import type { Metadata } from 'next'
import Link from 'next/link'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'My Meals | NITER Girls Hostel' }

type Collection = {
  collection_id: number
  meal_date: string
  meal_type: 'Lunch' | 'Dinner'
  collected_at: string
}

function dhakaDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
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

  const { data: collections, error: collectionsError } = await supabase
    .from('meal_collections')
    .select('collection_id, meal_date, meal_type, collected_at')
    .eq('student_id', student.student_id)
    .order('meal_date', { ascending: false })
    .order('collected_at', { ascending: false })
    .limit(60)

  if (collectionsError) {
    console.error('Student meal history query failed:', collectionsError.message)
    throw new Error('Could not load your meal records.')
  }

  const records = (collections ?? []) as Collection[]
  const today = dhakaDate()
  const todayRecords = records.filter((record) => record.meal_date === today)
  const lunchCollected = todayRecords.some((record) => record.meal_type === 'Lunch')
  const dinnerCollected = todayRecords.some((record) => record.meal_type === 'Dinner')

  return (
    <main className="min-h-dvh bg-background px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">NITER Girls Hostel · Student Portal</p>
            <h1 className="mt-1 text-2xl font-semibold">My Meals</h1>
            <p className="mt-1 text-sm text-muted-foreground">{student.full_name} · {student.university_id}</p>
          </div>
          <Link href="/student-portal" className="rounded-lg border px-4 py-2 text-sm">Back to Student Portal</Link>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">Today's Lunch</p>
            <p className="mt-2 text-xl font-semibold">{lunchCollected ? 'Collected' : 'Not collected'}</p>
            <p className="mt-1 text-xs text-muted-foreground">{today}</p>
          </article>
          <article className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">Today's Dinner</p>
            <p className="mt-2 text-xl font-semibold">{dinnerCollected ? 'Collected' : 'Not collected'}</p>
            <p className="mt-1 text-xs text-muted-foreground">{today}</p>
          </article>
        </section>

        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Meal balance and payments</h2>
          <p className="mt-2 text-sm text-muted-foreground">Your meal-credit balance and payment history will appear here after the Warden's payment records are enabled. No estimated balance is shown.</p>
        </section>

        <section className="overflow-hidden rounded-xl border bg-card">
          <div className="border-b p-4">
            <h2 className="font-semibold">Recent meal history</h2>
            <p className="text-sm text-muted-foreground">The latest 60 recorded meal collections.</p>
          </div>
          {records.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No meals have been recorded for your account yet.</p>
          ) : (
            <div className="divide-y">
              {records.map((record) => (
                <article key={record.collection_id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-medium">{record.meal_type}</p>
                    <p className="text-sm text-muted-foreground">{dateLabel(record.meal_date)}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">Collected</span>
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
