'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export type ComplaintFormState = { error?: string; success?: string }

export async function submitComplaint(_state: ComplaintFormState, formData: FormData): Promise<ComplaintFormState> {
  const user = await requireRole('student')
  const issue_description = String(formData.get('issue_description') ?? '').trim()
  if (issue_description.length < 5 || issue_description.length > 500) return { error: 'Please describe your issue in 5 to 500 characters.' }
  const supabase = await createClient()
  const { data: roleRecord, error: roleError } = await supabase.from('user_roles').select('university_id').eq('user_id', user.id).maybeSingle()
  if (roleError || !roleRecord?.university_id) return { error: 'Your student profile is not linked yet. Contact the warden.' }
  const { data: student, error: studentError } = await supabase.from('students').select('student_id').eq('university_id', roleRecord.university_id).maybeSingle()
  if (studentError || !student) return { error: 'Your student record could not be found. Contact the warden.' }
  const { error } = await supabase.from('complaints').insert({ student_id: student.student_id, issue_description, status: 'Pending' })
  if (error) {
    console.error('Complaint submission failed:', error.message)
    return { error: 'Your complaint could not be saved. Please try again.' }
  }
  revalidatePath('/dashboard/complaints')
  revalidatePath('/dashboard')
  return { success: 'Your complaint has been submitted successfully.' }
}
