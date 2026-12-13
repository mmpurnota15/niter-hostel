import type { Metadata } from 'next'

import { StudentForm } from './student-form'
import { StudentsTable } from '@/components/dashboard/students-table'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Student Management | NITER Girls Hostel',
}

export default async function StudentsPage() {
  await requireRole('admin')
  const supabase = await createClient()

  const { data: students, error } = await supabase
    .from('students')
    .select('student_id, university_id, full_name, email, department, batch, room_id')
    .order('student_id', { ascending: false })

  if (error) {
    console.error('Student list query failed:', error.message)
    throw new Error('Could not load student records.')
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Student Management</h1>
          <p className="text-sm text-muted-foreground">
            Register hostel residents and view their saved records.
          </p>
        </div>
        <StudentForm />
        <StudentsTable students={students ?? []} />
      </div>
    </DashboardShell>
  )
}
