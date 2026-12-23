import type { Metadata } from 'next'
import Link from 'next/link'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { recordMealCollection } from './actions'
import { MealQrScanner } from '@/components/staff/meal-qr-scanner'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Meal Collection | NITER Girls Hostel' }

type RosterRow = {
  student_id: number
  university_id: string
  full_name: string
  room_number: string | null
  lunch_collected: boolean
  dinner_collected: boolean
}

function localDate() {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  return `${year}-${month}-${day}`
}

export default async function MealCollectionPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; saved?: string; error?: string }>
}) {
  await requireRole('staff')
  const params = await searchParams
  const selectedDate = params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : localDate()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_kitchen_meal_roster', { p_meal_date: selectedDate })
  if (error) {
    if (error.message.includes('NOT_AUTHORIZED')) {
      return <main className="min-h-dvh bg-background px-4 py-10"><div className="mx-auto max-w-3xl rounded-xl border border-border/70 bg-card p-6 shadow-sm"><h1 className="text-xl font-semibold">Kitchen staff only</h1><p className="mt-2 text-sm text-muted-foreground">Meal collection can only be recorded by staff assigned to the Kitchen sector.</p><Link className="mt-4 inline-block text-sm underline" href="/staff-portal">Back to Staff Portal</Link></div></main>
    }
    throw new Error('Could not load the meal collection roster.')
  }
  const rows = (data ?? []) as RosterRow[]
  const collectedLunch = rows.filter((row) => row.lunch_collected).length
  const collectedDinner = rows.filter((row) => row.dinner_collected).length

  const messages: Record<string, string> = {
    invalid: 'Invalid student or meal details.',
    duplicate: 'This meal has already been recorded for this student and date.',
    unauthorized: 'Only kitchen staff can record meal collection.',
    failed: 'Could not save this meal record. Please try again.',
    credits: 'This student has no available meal credits for this date. Please contact the Warden.',
    future: 'Meal collection cannot be recorded for a future date.',
  }

  return (
    <main className="min-h-dvh bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-7">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
          <div>
            <p className="text-sm text-muted-foreground">NITER Girls Hostel · Kitchen Staff</p>
            <h1 className="mt-1 text-2xl font-semibold">Meal Collection</h1>
            <p className="mt-1 text-sm text-muted-foreground">Record each student's lunch and dinner collection.</p>
          </div>
          <Link href="/staff-portal" className="rounded-lg border border-border bg-white px-4 py-2 text-sm font-medium text-foreground transition hover:bg-secondary">Back to Staff Portal</Link>
        </header>

        <section className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <form method="get" className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-sm font-medium">Meal date
              <input type="date" name="date" value={selectedDate} max={localDate()} className="h-10 rounded-md border border-input bg-background px-3" />
            </label>
            <button className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">View date</button>
          </form>
          <Link href="/staff-portal/meals" className="h-10 rounded-md border border-border bg-white px-4 py-2 text-sm font-medium hover:bg-muted">Today</Link>
          <div className="flex gap-5 text-sm">
            <p><span className="font-semibold">{collectedLunch}/{rows.length}</span><br /><span className="text-muted-foreground">Lunch collected</span></p>
            <p><span className="font-semibold">{collectedDinner}/{rows.length}</span><br /><span className="text-muted-foreground">Dinner collected</span></p>
          </div>
        </section>

        {params.saved === '1' && <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">Meal collection recorded successfully.</p>}
        {params.error && messages[params.error] && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{messages[params.error]}</p>}

        <MealQrScanner />

        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <div className="border-b border-border/70 bg-muted/30 p-4"><h2 className="font-semibold">Student roster</h2><p className="text-sm text-muted-foreground">Students are listed by University ID. Each meal can be recorded only once per day.</p></div>
          {rows.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No student records found.</p> : <div className="divide-y divide-border/70">
            {rows.map((student) => (
              <article key={student.student_id} className="grid gap-3 p-4 transition-colors hover:bg-secondary/35 sm:p-5 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center">
                <div className="min-w-0">
                  <p className="font-medium">{student.full_name}</p>
                  <p className="text-sm text-muted-foreground">{student.university_id} · Room {student.room_number ?? 'Not assigned'}</p>
                </div>
                <div className="flex items-center gap-2">
                  {student.lunch_collected ? <span className="rounded-md bg-emerald-100 px-3 py-2 text-xs font-medium text-emerald-800">Lunch recorded</span> : <form action={recordMealCollection}><input type="hidden" name="student_id" value={student.student_id} /><input type="hidden" name="meal_date" value={selectedDate} /><button name="meal_type" value="Lunch" className="h-9 rounded-md border px-3 text-sm hover:bg-muted">Mark Lunch</button></form>}
                </div>
                <div className="flex items-center gap-2">
                  {student.dinner_collected ? <span className="rounded-md bg-emerald-100 px-3 py-2 text-xs font-medium text-emerald-800">Dinner recorded</span> : <form action={recordMealCollection}><input type="hidden" name="student_id" value={student.student_id} /><input type="hidden" name="meal_date" value={selectedDate} /><button name="meal_type" value="Dinner" className="h-9 rounded-md border px-3 text-sm hover:bg-muted">Mark Dinner</button></form>}
                </div>
              </article>
            ))}
          </div>}
        </section>
      </div>
    </main>
  )
}
