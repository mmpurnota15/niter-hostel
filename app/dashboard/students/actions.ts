'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { provisionLoginAccount } from '@/utils/supabase/provision-login-account'

export type StudentFormState = { error?: string; success?: string }

export async function createStudent(_previousState: StudentFormState, formData: FormData): Promise<StudentFormState> {
  await requireRole('admin')

  const student = {
    university_id: String(formData.get('university_id') ?? '').trim(),
    full_name: String(formData.get('full_name') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim().toLowerCase(),
    phone: String(formData.get('phone') ?? '').trim(),
    guardian_name: String(formData.get('guardian_name') ?? '').trim(),
    guardian_phone: String(formData.get('guardian_phone') ?? '').trim(),
    department: String(formData.get('department') ?? '').trim(),
    batch: String(formData.get('batch') ?? '').trim(),
    blood_group: String(formData.get('blood_group') ?? '').trim(),
  }

  const requiredFields = [student.university_id, student.full_name, student.email, student.phone, student.guardian_name, student.guardian_phone, student.department, student.batch]
  if (requiredFields.some((value) => !value)) return { error: 'Please complete all required fields.' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) return { error: 'Enter a valid email address.' }

  const createAccount = formData.get('create_login_account') === 'on'
  const password = String(formData.get('initial_password') ?? '')
  if (createAccount && password.length < 8) return { error: 'For a login account, use an initial password with at least 8 characters.' }

  const supabase = await createClient()
  const { error } = await supabase.from('students').insert({ ...student, blood_group: student.blood_group || null })
  if (error) {
    if (error.code === '23505') return { error: 'That University ID, email or phone number is already registered.' }
    console.error('Student creation failed:', error.message)
    return { error: 'Could not save the student. Please check the details and try again.' }
  }

  let message = 'Student record added successfully.'
  if (createAccount) {
    const account = await provisionLoginAccount({ role: 'student', identifier: student.university_id, email: student.email, password })
    message = account.error
      ? `Student saved, but the login account was not created: ${account.error} Open Login Accounts to retry.`
      : 'Student record and login account created successfully.'
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/students')
  revalidatePath('/dashboard/accounts')
  return { success: message }
}

'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export type EditStudentState = { error?: string; success?: string }

export async function updateStudent(studentId: number, _state: EditStudentState, formData: FormData): Promise<EditStudentState> {
  await requireRole('admin')
  if (!Number.isSafeInteger(studentId) || studentId <= 0) return { error: 'Invalid student record.' }

  const student = {
    full_name: String(formData.get('full_name') ?? '').trim(),
    phone: String(formData.get('phone') ?? '').trim(),
    guardian_name: String(formData.get('guardian_name') ?? '').trim(),
    guardian_phone: String(formData.get('guardian_phone') ?? '').trim(),
    department: String(formData.get('department') ?? '').trim(),
    batch: String(formData.get('batch') ?? '').trim(),
    blood_group: String(formData.get('blood_group') ?? '').trim(),
  }
  if ([student.full_name, student.phone, student.guardian_name, student.guardian_phone, student.department, student.batch].some((value) => !value)) {
    return { error: 'Complete all required fields.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('students').update({
    ...student,
    blood_group: student.blood_group || null,
  }).eq('student_id', studentId)

  if (error?.code === '23505') return { error: 'That phone number is already registered to another student.' }
  if (error) {
    console.error('Student update failed:', error.message)
    return { error: 'Could not update this student. Please check the details.' }
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/students')
  revalidatePath(`/dashboard/students/${studentId}`)
  revalidatePath(`/dashboard/students/${studentId}/edit`)
  return { success: 'Student details updated successfully.' }
}
