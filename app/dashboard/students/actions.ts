'use server'

import { revalidatePath } from 'next/cache'

import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export type StudentFormState = {
  error?: string
  success?: string
}

export async function createStudent(
  _previousState: StudentFormState,
  formData: FormData,
): Promise<StudentFormState> {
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

  const requiredFields = [
    student.university_id,
    student.full_name,
    student.email,
    student.phone,
    student.guardian_name,
    student.guardian_phone,
    student.department,
    student.batch,
  ]

  if (requiredFields.some((value) => !value)) {
    return { error: 'Please complete all required fields.' }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
    return { error: 'Enter a valid email address.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('students').insert({
    ...student,
    blood_group: student.blood_group || null,
  })

  if (error) {
    if (error.code === '23505') {
      return { error: 'That University ID, email or phone number is already registered.' }
    }
    console.error('Student creation failed:', error.message)
    return { error: 'Could not save the student. Please check the details and try again.' }
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/students')
  return { success: 'Student record added successfully.' }
}
