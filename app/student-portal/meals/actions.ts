'use server'

import { createHash, randomBytes } from 'node:crypto'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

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
    return { token: null, error: 'Invalid meal type.' }
  }

  const rawToken = randomBytes(32).toString('hex')
  const tokenHash = createHash('sha256').update(rawToken).digest('hex')
  const supabase = await createClient()
  let error: { message: string } | null = null
  try {
    const result = await supabase.rpc('issue_meal_qr_token', {
      p_token_hash: tokenHash,
      p_meal_date: dhakaToday(),
      p_meal_type: mealType,
    })
    error = result.error
  } catch (cause) {
    console.error('Meal QR issue request failed:', cause)
    return { token: null, error: 'Could not generate your meal QR. Please try again.' }
  }

  if (error) {
    if (error.message.includes('MEAL_ALREADY_RECORDED')) return { token: null, error: 'This meal has already been collected today.' }
    if (error.message.includes('INSUFFICIENT_MEAL_CREDITS')) return { token: null, error: 'You do not have any valid meal credits.' }
    if (error.message.includes('NOT_AUTHORIZED')) return { token: null, error: 'Your student account could not be verified.' }
    console.error('Meal QR issue failed:', error.message)
    return { token: null, error: 'Could not generate your meal QR. Please try again.' }
  }

  return { token: rawToken, error: null, expiresInSeconds: 60 }
}
