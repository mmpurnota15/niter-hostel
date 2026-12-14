'use server'

import { createHash } from 'node:crypto'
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


type MealType = 'Lunch' | 'Dinner'

export async function redeemMealQrToken(rawToken: string, mealType: MealType) {
  await requireRole('staff')
  if (!rawToken || !/^[0-9a-f]{64}$/.test(rawToken) || (mealType !== 'Lunch' && mealType !== 'Dinner')) {
    return { success: false, error: 'Invalid QR code.', collection: null }
  }

  const tokenHash = createHash('sha256').update(rawToken).digest('hex')
  const supabase = await createClient()
  let data: unknown = null
  let error: { message: string } | null = null
  try {
    const result = await supabase.rpc('redeem_kitchen_meal_qr', {
      p_token_hash: tokenHash,
      p_expected_meal_type: mealType,
    })
    data = result.data
    error = result.error
  } catch (cause) {
    console.error('Meal QR redemption request failed:', cause)
    return { success: false, error: 'Could not redeem this QR code. Please try again.', collection: null }
  }

  revalidatePath('/staff-portal/meals')
  revalidatePath('/dashboard/meals')
  revalidatePath('/student-portal/meals')
  revalidatePath('/dashboard/payments')

  if (error) {
    if (error.message.includes('MEAL_QR_ALREADY_USED') || error.message.includes('MEAL_ALREADY_RECORDED')) return { success: false, error: 'This meal token has already been used.', collection: null }
    if (error.message.includes('MEAL_QR_EXPIRED')) return { success: false, error: 'This QR code has expired. Ask the student to refresh it.', collection: null }
    if (error.message.includes('WRONG_MEAL_SESSION')) return { success: false, error: 'This QR is for a different meal session.', collection: null }
    if (error.message.includes('INSUFFICIENT_MEAL_CREDITS')) return { success: false, error: 'This student has no available meal credits.', collection: null }
    if (error.message.includes('NOT_AUTHORIZED')) return { success: false, error: 'Only Kitchen staff can scan meal tokens.', collection: null }
    console.error('Meal QR redemption failed:', error.message)
    return { success: false, error: 'Could not redeem this QR code. Please try again.', collection: null }
  }

  return { success: true, error: null, collection: data as { student_name: string; university_id: string; meal_type: MealType } }
}
