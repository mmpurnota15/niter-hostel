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
  const month = /^\d{4}-\d{2}$/.test(requestedMonth) && !Number.isNaN(Date.parse(`${requestedMonth}-01T00:00:00Z`)) ? requestedMonth : dhakaMonth()
  const [year, monthNumber] = month.split('-').map(Number)
  const start = `${month}-01`
  const end = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10)
  const supabase = await createClient()

  const [
    { data: students, error: studentsError },
    { data: rooms, error: roomsError },
    { data: staff, error: staffError },
    { data: complaints, error: complaintsError },
    { data: meals, error: mealsError },
    { data: payments, error: paymentsError },
    { data: activities, error: activitiesError },
  ] = await Promise.all([
    supabase.from('students').select('student_id, university_id, full_name, room_id').order('full_name'),
    supabase.from('rooms').select('room_id, room_number, total_beds').order('room_number'),
    supabase.from('staff').select('staff_id, staff_name, sector, role').order('staff_name'),
    supabase.from('complaints').select('complaint_id, status, date_filed').gte('date_filed', start).lte('date_filed', `${end}T23:59:59`),
    supabase.from('meal_collections').select('collection_id, meal_type, meal_date').gte('meal_date', start).lte('meal_date', end),
    supabase.from('meal_payments').select('payment_id, student_id, amount_paid, covered_month').eq('covered_month', start),
    supabase.from('activity_logs').select('activity_id, actor_identifier, actor_role, action, entity, record_id, created_at').gte('created_at', `${start}T00:00:00`).lte('created_at', `${end}T23:59:59`).order('created_at', { ascending: false }).limit(300),
  ])
  const error = studentsError || roomsError || staffError || complaintsError || mealsError || paymentsError || activitiesError
  if (error) {
    console.error('Hostel analytics export failed:', error.message)
    return NextResponse.json({ error: 'Could not generate the report.' }, { status: 500 })
  }

  const studentRows = students ?? []
  const roomRows = rooms ?? []
  const staffRows = staff ?? []
  const complaintRows = complaints ?? []
  const mealRows = meals ?? []
  const paymentRows = payments ?? []
  const activityRows = activities ?? []
  const occupied = studentRows.filter((student) => student.room_id !== null).length
  const beds = roomRows.reduce((sum, room) => sum + Number(room.total_beds || 0), 0)
  const activeComplaints = complaintRows.filter((row) => row.status?.toLowerCase() !== 'resolved').length
  const lunch = mealRows.filter((row) => row.meal_type === 'Lunch').length
  const dinner = mealRows.filter((row) => row.meal_type === 'Dinner').length
  const paidStudents = new Set(paymentRows.map((row) => row.student_id)).size
  const byEntity = new Map<string, number>()
  for (const row of activityRows) byEntity.set(row.entity, (byEntity.get(row.entity) ?? 0) + 1)

  const rows: (string | number)[][] = [
    ['NITER Girls Hostel — Analytics & Reports', month],
    [],
    ['Overview metric', 'Value'],
    ['Registered students', studentRows.length],
    ['Currently room-assigned students', occupied],
    ['Total rooms', roomRows.length],
    ['Total beds', beds],
    ['Available beds (current)', Math.max(0, beds - occupied)],
    ['Current occupancy percentage', beds ? Math.round(occupied / beds * 100) : 0],
    ['Staff members', staffRows.length],
    ['Complaints filed in selected month', complaintRows.length],
    ['Active complaints (current status)', activeComplaints],
    ['Resolved complaints (current status)', complaintRows.length - activeComplaints],
    ['Meals collected in selected month', mealRows.length],
    ['Lunches collected', lunch],
    ['Dinners collected', dinner],
    ['Payments recorded for month (BDT)', paymentRows.reduce((sum, row) => sum + Number(row.amount_paid || 0), 0)],
    ['Payment entries', paymentRows.length],
    ['Students with payment record', paidStudents],
    ['Activity rows returned (max 300)', activityRows.length],
    [],
    ['Room occupancy (current)', 'Room Number', 'Beds', 'Occupied', 'Available'],
    ...roomRows.map((room) => {
      const count = studentRows.filter((student) => student.room_id === room.room_id).length
      return ['', room.room_number, room.total_beds, count, Math.max(0, room.total_beds - count)]
    }),
    [],
    ['Staff distribution', 'Sector', 'Count'],
    ...Array.from(staffRows.reduce((map, member) => {
      const sector = member.sector || member.role || 'Other'
      map.set(sector, (map.get(sector) ?? 0) + 1)
      return map
    }, new Map<string, number>())).map(([sector, count]) => ['', sector, count]),
    [],
    ['Complaint status', 'Count'],
    ['Active / unresolved', activeComplaints],
    ['Resolved', complaintRows.length - activeComplaints],
    [],
    ['Meal collection', 'Count'],
    ['Lunch', lunch],
    ['Dinner', dinner],
    [],
    ['Activity by section', 'Count'],
    ...Array.from(byEntity.entries()).sort((a, b) => b[1] - a[1]).map(([entity, count]) => [entity, count]),
    [],
    ['Recent activity', 'Actor', 'Role', 'Action', 'Section', 'Record ID', 'Timestamp'],
    ...activityRows.slice(0, 100).map((row) => [row.activity_id, row.actor_identifier || 'System', row.actor_role || 'Unknown', row.action, row.entity, row.record_id, row.created_at]),
  ]
  const csv = '\uFEFF' + rows.map((row) => row.map((cell) => csvCell(cell ?? '')).join(',')).join('\r\n')
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="niter-hostel-analytics-${month}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
