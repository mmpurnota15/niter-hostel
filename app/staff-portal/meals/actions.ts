'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export async function recordMealCollection(formData: FormData) {
  await requireRole('staff')
  const studentId = Number(formData.get('student_id'))
  const mealDate = String(formData.get('meal_date') ?? '')
  const mealType = String(formData.get('meal_type') ?? '')

  if (!Number.isInteger(studentId) || studentId < 1 || !/^\d{4}-\d{2}-\d{2}$/.test(mealDate) || !['Lunch', 'Dinner'].includes(mealType)) {
    redirect('/staff-portal/meals?error=invalid')
  }

  const supabase = await createClient()
  const { error } = await supabase.rpc('record_kitchen_meal', {
    p_student_id: studentId,
    p_meal_date: mealDate,
    p_meal_type: mealType,
  })

  revalidatePath('/staff-portal/meals')
  revalidatePath('/dashboard/meals')
  if (error) {
    if (error.message.includes('MEAL_ALREADY_RECORDED')) redirect('/staff-portal/meals?error=duplicate')
    if (error.message.includes('NOT_AUTHORIZED')) redirect('/staff-portal/meals?error=unauthorized')
    if (error.message.includes('INSUFFICIENT_MEAL_CREDITS')) redirect('/staff-portal/meals?error=credits')
    if (error.message.includes('FUTURE_MEAL_DATE_NOT_ALLOWED')) redirect('/staff-portal/meals?error=future')
    console.error('Meal collection recording failed:', error.message)
    redirect('/staff-portal/meals?error=failed')
  }

  redirect(`/staff-portal/meals?date=${mealDate}&saved=1`)
}
