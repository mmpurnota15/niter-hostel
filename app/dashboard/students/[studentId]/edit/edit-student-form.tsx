'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { updateStudent, type EditStudentState } from '../../actions'

const initialState: EditStudentState = {}

export function EditStudentForm({ student }: {
  student: { student_id: number; university_id: string; full_name: string; email: string; phone: string | null; guardian_name: string; guardian_phone: string; department: string; batch: string; blood_group: string | null }
}) {
  const actionForStudent = updateStudent.bind(null, student.student_id)
  const [state, action, pending] = useActionState(actionForStudent, initialState)

  return (
    <form action={action} className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <div>
        <h1 className="text-xl font-semibold">Edit student details</h1>
        <p className="mt-1 text-sm text-muted-foreground">University ID and login email are kept unchanged so the student's sign-in remains connected.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">University ID<input value={student.university_id} readOnly className="h-11 w-full rounded-xl border bg-muted px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Login email<input value={student.email} readOnly className="h-10 w-full rounded-lg border bg-muted px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Full name<input name="full_name" required defaultValue={student.full_name} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal transition-colors focus-visible:ring-2 focus-visible:ring-ring" /></label>
        <label className="space-y-1.5 text-sm font-medium">Phone<input name="phone" required defaultValue={student.phone ?? ''} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Guardian name<input name="guardian_name" required defaultValue={student.guardian_name} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Guardian phone<input name="guardian_phone" required defaultValue={student.guardian_phone} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Department<input name="department" required defaultValue={student.department} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Batch<input name="batch" required defaultValue={student.batch} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium sm:col-span-2">Blood group<input name="blood_group" defaultValue={student.blood_group ?? ''} placeholder="e.g. B+" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal" /></label>
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}
      <div className="flex flex-wrap gap-2">
        <button disabled={pending} className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-60">{pending ? 'Saving...' : 'Save changes'}</button>
        <Link href={`/dashboard/students/${student.student_id}`} className="inline-flex h-10 items-center rounded-lg border px-5 text-sm font-medium">Cancel</Link>
      </div>
    </form>
  )
}
