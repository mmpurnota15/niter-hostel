import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { EditStudentForm } from './edit-student-form'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Edit Student | NITER Girls Hostel' }

export default async function EditStudentPage({ params }: { params: Promise<{ studentId: string }> }) {
  await requireRole('admin')
  const { studentId: rawId } = await params
  const studentId = Number(rawId)
  if (!Number.isSafeInteger(studentId) || studentId <= 0) notFound()

  const supabase = await createClient()
  const { data: student, error } = await supabase.from('students')
    .select('student_id, university_id, full_name, email, phone, guardian_name, guardian_phone, department, batch, blood_group')
    .eq('student_id', studentId).maybeSingle()

  if (error) {
    console.error('Student edit query failed:', error.message)
    throw new Error('Could not load student details.')
  }
  if (!student) notFound()

  return <DashboardShell><div className="mx-auto max-w-3xl space-y-5">
    <Link href={`/dashboard/students/${studentId}`} className="text-sm text-muted-foreground hover:text-foreground">← Back to Student Profile</Link>
    <EditStudentForm student={student} />
  </div></DashboardShell>
}
