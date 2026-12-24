import type { Metadata } from 'next'
import Link from 'next/link'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Meal System | NITER Girls Hostel' }

type StudentRow = {
  student_id: number
  university_id: string
  full_name: string
  room: { room_number: string } | { room_number: string }[] | null
}

type CollectionRow = {
  collection_id: number
  student_id: number
  meal_type: 'Lunch' | 'Dinner'
  collected_at: string
  staff: { staff_name: string; staff_code: string } | { staff_name: string; staff_code: string }[] | null
}

function dhakaDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function one<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value
}

function timeLabel(value: string) {
  return new Intl.DateTimeFormat('en-BD', {
    timeZone: 'Asia/Dhaka',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

export default async function MealSystemPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; q?: string }>
}) {
  await requireRole('admin')
  const params = await searchParams
  const requestedDate = params.date ?? ''
  const selectedDate = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) &&
    !Number.isNaN(Date.parse(requestedDate)) &&
    new Date(requestedDate).toISOString().slice(0, 10) === requestedDate
    ? requestedDate
    : dhakaDate()
  const search = (params.q ?? '').trim().toLowerCase()

  const supabase = await createClient()
  const [{ data: students, error: studentsError }, { data: collections, error: collectionsError }] = await Promise.all([
    supabase
      .from('students')
      .select('student_id, university_id, full_name, room:rooms(room_number)')
      .order('university_id'),
    supabase
      .from('meal_collections')
      .select('collection_id, student_id, meal_type, collected_at, staff:staff(staff_name, staff_code)')
      .eq('meal_date', selectedDate)
      .order('collected_at'),
  ])

  if (studentsError || collectionsError) {
    console.error('Meal system query failed:', studentsError?.message, collectionsError?.message)
    throw new Error('Could not load meal collection records.')
  }

  const studentRows = (students ?? []) as unknown as StudentRow[]
  const collectionRows = (collections ?? []) as unknown as CollectionRow[]
  const visibleStudents = studentRows.filter((student) =>
    !search ||
    student.full_name.toLowerCase().includes(search) ||
    student.university_id.toLowerCase().includes(search),
  )
  const lunchCount = collectionRows.filter((row) => row.meal_type === 'Lunch').length
  const dinnerCount = collectionRows.filter((row) => row.meal_type === 'Dinner').length

  function mealDetails(studentId: number, mealType: 'Lunch' | 'Dinner') {
    const record = collectionRows.find((row) => row.student_id === studentId && row.meal_type === mealType)
    if (!record) return null
    const staff = one(record.staff)
    return { time: timeLabel(record.collected_at), staffName: staff?.staff_name ?? 'Staff record unavailable' }
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <header className="overflow-hidden rounded-2xl border border-[#d8e5f0] bg-gradient-to-br from-[#edf5fc] via-white to-[#f5f9fd] p-5 shadow-sm sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52718d]">Dining services · Warden workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#173b5e] sm:text-3xl">Meal System</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#61778b]">Monitor daily lunch and dinner collection records entered by Kitchen staff.</p>
        </header>

        <nav aria-label="Meal system navigation" className="flex flex-wrap gap-2 rounded-xl border bg-card p-2">
          <Link href="/dashboard/meals" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Daily Meal Records</Link>
          <Link href="/dashboard/meals/reports" className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Monthly Report</Link>
          <Link href="/dashboard/payments" className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Meal Payments</Link>
        </nav>

        <section className="grid gap-4 sm:grid-cols-3">
          <a href="/dashboard/students" className="block rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#9bbbd5] hover:shadow-md"><p className="text-sm text-[#60788e]">Registered students</p><p className="mt-1 text-2xl font-semibold">{studentRows.length}</p><p className="mt-2 text-xs text-[#60788e]">Open student directory ↗</p></a>
          <a href="#daily-collection-roster" className="block rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#9bbbd5] hover:shadow-md"><p className="text-sm text-[#60788e]">Lunch collected</p><p className="mt-1 text-2xl font-semibold">{lunchCount}<span className="text-sm font-normal text-muted-foreground"> / {studentRows.length}</span></p><p className="mt-2 text-xs text-[#60788e]">View daily roster ↗</p></a>
          <a href="#daily-collection-roster" className="block rounded-xl border bg-card p-4 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"><p className="text-sm text-[#60788e]">Dinner collected</p><p className="mt-1 text-2xl font-semibold">{dinnerCount}<span className="text-sm font-normal text-muted-foreground"> / {studentRows.length}</span></p><p className="mt-2 text-xs text-muted-foreground">View daily roster ↗</p></a>
        </section>

        <section className="rounded-2xl border border-[#dce7f0] bg-white p-5 shadow-sm">
          <form method="get" className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-sm font-medium">Meal date
              <input type="date" name="date" value={selectedDate} max={dhakaDate()} className="h-10 rounded-md border bg-background px-3" />
            </label>
            <label className="grid min-w-56 flex-1 gap-1 text-sm font-medium">Find student
              <input type="search" name="q" defaultValue={params.q ?? ''} placeholder="Name or University ID" className="h-10 rounded-md border bg-background px-3 font-normal" />
            </label>
            <button className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Apply</button>
            <a href="/dashboard/meals" className="h-10 rounded-md border px-4 py-2 text-sm">Clear</a>
          </form>
          <p className="mt-3 text-xs text-muted-foreground">Collection records for {selectedDate}. Times are shown in Bangladesh time.</p>
        </section>

        <section id="daily-collection-roster" className="overflow-hidden rounded-2xl border border-[#dce7f0] bg-white shadow-sm">
          <div className="border-b border-[#e5edf4] bg-[#f6f9fc] p-5">
            <h2 className="font-semibold">Daily collection roster</h2>
            <p className="text-sm text-muted-foreground">A student is marked collected only after Kitchen staff records that meal.</p>
          </div>
          {visibleStudents.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No matching students found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                  <tr><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Room</th><th className="px-4 py-3 font-medium">Lunch</th><th className="px-4 py-3 font-medium">Dinner</th></tr>
                </thead>
                <tbody className="divide-y">
                  {visibleStudents.map((student) => {
                    const room = one(student.room)
                    const lunch = mealDetails(student.student_id, 'Lunch')
                    const dinner = mealDetails(student.student_id, 'Dinner')
                    return (
                      <tr key={student.student_id}>
                        <td className="px-4 py-4"><p className="font-medium">{student.full_name}</p><p className="text-xs text-muted-foreground">{student.university_id}</p></td>
                        <td className="px-4 py-4">{room?.room_number ?? '—'}</td>
                        {[lunch, dinner].map((meal, index) => (
                          <td key={index} className="px-4 py-4">
                            {meal ? <><span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">Collected</span><p className="mt-1 text-xs text-muted-foreground">{meal.time} · {meal.staffName}</p></> : <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">Not collected</span>}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t px-4 py-3 text-xs text-muted-foreground">Showing {visibleStudents.length} of {studentRows.length} students · {collectionRows.length} meal records on this date.</div>
        </section>
      </div>
    </DashboardShell>
  )
}
