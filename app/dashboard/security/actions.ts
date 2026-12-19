'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export async function updateIncidentStatus(formData: FormData) {
  const user = await requireRole('admin')
  const incidentId = Number(formData.get('incident_id'))
  const status = String(formData.get('status') ?? '')
  const resolutionNotes = String(formData.get('resolution_notes') ?? '').trim()
  if (!Number.isSafeInteger(incidentId) || incidentId < 1 || !['Submitted', 'Under Review', 'Resolved'].includes(status)) throw new Error('Invalid incident update.')
  if (resolutionNotes.length > 2000) throw new Error('Warden notes must be 2,000 characters or fewer.')
  const supabase = await createClient()
  const { error } = await supabase.from('security_incident_reports').update({
    status,
    resolution_notes: resolutionNotes || null,
    reviewed_by: user.id,
    updated_at: new Date().toISOString(),
  }).eq('incident_id', incidentId)
  if (error) {
    console.error('Incident review update failed:', error.message)
    throw new Error('Could not update the incident report.')
  }
  revalidatePath('/dashboard/security')
  revalidatePath('/staff-portal/security')
}
