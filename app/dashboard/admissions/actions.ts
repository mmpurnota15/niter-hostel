'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'
import { createServiceClient } from '@/utils/supabase/service'

export type AdmissionReviewState = { error?: string; success?: string }

export async function reviewHostelApplication(
  applicationId: number,
  _previousState: AdmissionReviewState,
  formData: FormData,
): Promise<AdmissionReviewState> {
  const user = await requireRole('admin')
  if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
    return { error: 'Invalid application.' }
  }

  const decision = String(formData.get('decision') ?? '')
  const note = String(formData.get('admin_note') ?? '').trim()

  if (!['approve', 'in_review', 'needs_correction', 'rejected'].includes(decision)) {
    return { error: 'Choose a valid review action.' }
  }
  if (['needs_correction', 'rejected'].includes(decision) && note.length < 5) {
    return { error: 'Add a short note explaining what the applicant needs to correct or why the application is rejected.' }
  }

  if (decision === 'approve') {
    const service = createServiceClient()
    const { error } = await service.rpc('approve_hostel_application', {
      p_application_id: applicationId,
      p_reviewed_by: user.id,
    })

    if (error) {
      console.error('Admission approval failed:', error.message)
      return { error: error.message.includes('already exists')
        ? 'A student record with this University ID already exists. Check the Students section before proceeding.'
        : 'Could not approve this application. Refresh and try again.' }
    }
  } else {
    const supabase = await createClient()
    const nextStatus = decision === 'needs_correction' ? 'needs_correction' : decision === 'in_review' ? 'in_review' : 'rejected'
    const { data, error } = await supabase
      .from('hostel_applications')
      .update({
        status: nextStatus,
        admin_note: note,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('application_id', applicationId)
      .in('status', ['pending', 'in_review'])
      .select('application_id')
      .maybeSingle()

    if (error || !data) {
      if (error) console.error('Admission review update failed:', error.message)
      return { error: 'Could not update the application. Please refresh and try again.' }
    }
  }

  revalidatePath('/dashboard/admissions')
  revalidatePath('/dashboard/students')
  revalidatePath('/dashboard/accounts')
  revalidatePath('/dashboard')
  return {
    success: decision === 'approve'
      ? 'Application approved. A student record has been created and is awaiting room allocation.'
      : decision === 'in_review'
        ? 'Application marked as in review.'
        : decision === 'needs_correction'
        ? 'Correction request sent. The applicant can submit an updated version using the same University ID.'
        : 'Application rejected. The applicant may submit a new version if permitted by the Warden.',
  }
}
