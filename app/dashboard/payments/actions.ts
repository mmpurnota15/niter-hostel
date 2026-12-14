'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export async function updateMealSettings(formData: FormData) {
  await requireRole('admin')
  const fee = Number(formData.get('monthly_fee'))
  const carryForwardMonths = Number(formData.get('carry_forward_months'))

  if (!Number.isFinite(fee) || fee <= 0 || !Number.isInteger(carryForwardMonths) || carryForwardMonths < 0 || carryForwardMonths > 3) {
    redirect('/dashboard/payments?error=settings')
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('meal_payment_settings')
    .update({ monthly_fee: fee, carry_forward_months: carryForwardMonths, updated_at: new Date().toISOString() })
    .eq('settings_id', true)

  if (error) {
    console.error('Meal settings update failed:', error.message)
    redirect('/dashboard/payments?error=failed')
  }

  revalidatePath('/dashboard/payments')
  revalidatePath('/dashboard/meals')
  revalidatePath('/student-portal/meals')
  redirect('/dashboard/payments?saved=settings')
}

export async function recordMealPayment(formData: FormData) {
  await requireRole('admin')
  const studentId = Number(formData.get('student_id'))
  const monthValue = String(formData.get('covered_month') ?? '')
  const amount = Number(formData.get('amount_paid'))

  if (!Number.isInteger(studentId) || studentId < 1 || !/^\d{4}-\d{2}$/.test(monthValue) || !Number.isFinite(amount) || amount <= 0) {
    redirect('/dashboard/payments?error=invalid')
  }

  const coveredMonth = `${monthValue}-01`
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_record_meal_payment', {
    p_student_id: studentId,
    p_covered_month: coveredMonth,
    p_amount_paid: amount,
  })

  if (error) {
    if (error.message.includes('MEAL_FEE_NOT_CONFIGURED')) redirect('/dashboard/payments?error=configure')
    if (error.message.includes('FULL_MONTHLY_FEE_REQUIRED')) redirect('/dashboard/payments?error=amount')
    if (error.message.includes('PAYMENT_ALREADY_RECORDED_FOR_MONTH')) redirect('/dashboard/payments?error=duplicate')
    if (error.message.includes('STUDENT_NOT_FOUND')) redirect('/dashboard/payments?error=student')
    console.error('Meal payment recording failed:', error.message)
    redirect('/dashboard/payments?error=failed')
  }

  revalidatePath('/dashboard/payments')
  revalidatePath('/student-portal/meals')
  redirect('/dashboard/payments?saved=payment')
}
