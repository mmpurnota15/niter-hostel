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
  const paymentMethod = String(formData.get('payment_method') ?? 'Cash')
  const transactionReference = String(formData.get('transaction_reference') ?? '').trim()

  if (!Number.isInteger(studentId) || studentId < 1 || !/^\d{4}-\d{2}$/.test(monthValue) || !Number.isFinite(amount) || amount <= 0) {
    redirect('/dashboard/payments?error=invalid')
  }

  const coveredMonth = `${monthValue}-01`
  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_record_meal_payment_with_method', {
    p_student_id: studentId,
    p_covered_month: coveredMonth,
    p_amount_paid: amount,
    p_payment_method: paymentMethod,
    p_transaction_reference: transactionReference || null,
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


export async function recordHostelFeePayment(formData: FormData) {
  await requireRole('admin')
  const studentId = Number(formData.get('student_id'))
  const category = String(formData.get('fee_category') ?? '')
  const description = String(formData.get('description') ?? '').trim()
  const amount = Number(formData.get('amount_paid'))
  const paymentMethod = String(formData.get('payment_method') ?? '')
  const transactionReference = String(formData.get('transaction_reference') ?? '').trim()
  const notes = String(formData.get('notes') ?? '').trim()

  if (!Number.isInteger(studentId) || studentId < 1 || !Number.isFinite(amount) || amount <= 0 ||
      !['Hostel Rent', 'Security Deposit', 'Utility', 'Other'].includes(category) ||
      description.length < 3 || description.length > 250 ||
      !['Cash', 'Bank Transfer', 'bKash', 'Nagad', 'Other'].includes(paymentMethod)) {
    redirect('/dashboard/payments?error=hostel-invalid')
  }

  const supabase = await createClient()
  const { data: paymentId, error } = await supabase.rpc('admin_record_hostel_fee_payment', {
    p_student_id: studentId,
    p_fee_category: category,
    p_description: description,
    p_amount_paid: amount,
    p_payment_method: paymentMethod,
    p_transaction_reference: transactionReference || null,
    p_notes: notes || null,
  })

  if (error || !paymentId) {
    if (error?.message.includes('STUDENT_NOT_FOUND')) redirect('/dashboard/payments?error=student')
    console.error('Hostel fee payment recording failed:', error?.message)
    redirect('/dashboard/payments?error=failed')
  }

  revalidatePath('/dashboard/payments')
  revalidatePath('/student-portal/meals')
  redirect('/dashboard/payments?saved=hostel-payment')
}


export async function recordStaffSalaryPayment(formData: FormData) {
  await requireRole('admin')
  const staffId = Number(formData.get('staff_id'))
  const monthValue = String(formData.get('salary_month') ?? '')
  const amount = Number(formData.get('amount_paid'))
  const paymentMethod = String(formData.get('payment_method') ?? '')
  const transactionReference = String(formData.get('transaction_reference') ?? '').trim()
  const notes = String(formData.get('notes') ?? '').trim()

  if (!Number.isInteger(staffId) || staffId < 1 || !/^\\d{4}-\\d{2}$/.test(monthValue) ||
      !Number.isFinite(amount) || amount <= 0 ||
      !['Cash', 'Bank Transfer', 'bKash', 'Nagad', 'Other'].includes(paymentMethod)) {
    redirect('/dashboard/payments?error=salary-invalid')
  }

  const supabase = await createClient()
  const { error } = await supabase.rpc('admin_record_staff_salary_payment', {
    p_staff_id: staffId,
    p_salary_month: `${monthValue}-01`,
    p_amount_paid: amount,
    p_payment_method: paymentMethod,
    p_transaction_reference: transactionReference || null,
    p_notes: notes || null,
  })
  if (error) {
    if (error.message.includes('SALARY_ALREADY_RECORDED_FOR_MONTH')) redirect('/dashboard/payments?error=salary-duplicate')
    if (error.message.includes('STAFF_NOT_FOUND')) redirect('/dashboard/payments?error=staff')
    console.error('Staff salary payment recording failed:', error.message)
    redirect('/dashboard/payments?error=failed')
  }
  revalidatePath('/dashboard/payments')
  revalidatePath('/staff-portal/payments')
  redirect('/dashboard/payments?saved=salary')
}
