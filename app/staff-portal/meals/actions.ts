'use server'

import { createHash, randomBytes } from 'node:crypto'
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

function dhakaToday() {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  return `${year}-${month}-${day}`
}

export async function issueMealQrToken(mealType: MealType) {
  await requireRole('student')
  if (mealType !== 'Lunch' && mealType !== 'Dinner') {
    return { error: 'Invalid meal type.' }
  }

  const rawToken = randomBytes(32).toString('hex')
  const tokenHash = createHash('sha256').update(rawToken).digest('hex')
  const supabase = await createClient()
  const { error } = await supabase.rpc('issue_meal_qr_token', {
    p_token_hash: tokenHash,
    p_meal_date: dhakaToday(),
    p_meal_type: mealType,
  })

  if (error) {
    if (error.message.includes('MEAL_ALREADY_RECORDED')) return { error: 'This meal has already been collected today.' }
    if (error.message.includes('INSUFFICIENT_MEAL_CREDITS')) return { error: 'You do not have any valid meal credits.' }
    if (error.message.includes('NOT_AUTHORIZED')) return { error: 'Your student account could not be verified.' }
    console.error('Meal QR issue failed:', error.message)
    return { error: 'Could not generate your meal QR. Please try again.' }
  }

  return { token: rawToken, expiresInSeconds: 60 }
}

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
