'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

async function requireSecurityStaff() {
  const user = await requireRole('staff')
  const supabase = await createClient()
  const { data: roleRecord } = await supabase.from('user_roles').select('university_id').eq('user_id', user.id).maybeSingle()
  if (!roleRecord?.university_id) throw new Error('Staff profile is not linked.')
  const { data: member } = await supabase.from('staff').select('staff_id, sector').eq('staff_code', roleRecord.university_id).maybeSingle()
  if (member?.sector !== 'Security') throw new Error('Security staff access only.')
  return { user, supabase }
}

export async function addVisitor(formData: FormData) {
  const { user, supabase } = await requireSecurityStaff()
  const visitorName = String(formData.get('visitor_name') ?? '').trim()
  const purpose = String(formData.get('purpose') ?? '').trim()
  const studentName = String(formData.get('visiting_student_name') ?? '').trim()
  const visitorPhone = String(formData.get('visitor_phone') ?? '').trim()
  const studentId = String(formData.get('visiting_student_university_id') ?? '').trim()
  const roomNumber = String(formData.get('room_number') ?? '').trim()
  const notes = String(formData.get('notes') ?? '').trim()
  if (visitorName.length < 2 || visitorName.length > 120 || purpose.length < 3 || purpose.length > 250 || studentName.length < 2 || studentName.length > 120) throw new Error('Please complete the required visitor details.')
  if (visitorPhone.length > 30 || studentId.length > 40 || roomNumber.length > 30 || notes.length > 1000) throw new Error('One or more visitor details are too long.')
  const { error } = await supabase.from('visitor_register').insert({
    visitor_name: visitorName,
    visitor_phone: visitorPhone || null,
    purpose,
    visiting_student_name: studentName,
    visiting_student_university_id: studentId || null,
    room_number: roomNumber || null,
    notes: notes || null,
    recorded_by: user.id,
  })
  if (error) {
    console.error('Visitor entry failed:', error.message)
    throw new Error('Could not save the visitor entry.')
  }
  revalidatePath('/staff-portal/security')
  revalidatePath('/dashboard/security')
}

export async function markVisitorExit(formData: FormData) {
  const { user, supabase } = await requireSecurityStaff()
  const visitorId = Number(formData.get('visitor_id'))
  if (!Number.isSafeInteger(visitorId) || visitorId < 1) throw new Error('Invalid visitor record.')
  const exitedAt = new Date().toISOString()
  const { error } = await supabase.from('visitor_register')
    .update({ exit_at: exitedAt, updated_at: exitedAt, last_updated_by: user.id })
    .eq('visitor_id', visitorId)
    .is('exit_at', null)
  if (error) {
    console.error('Visitor exit update failed:', error.message)
    throw new Error('Could not mark visitor exit.')
  }
  revalidatePath('/staff-portal/security')
  revalidatePath('/dashboard/security')
}

export async function submitIncidentReport(formData: FormData) {
  const { user, supabase } = await requireSecurityStaff()
  const category = String(formData.get('category') ?? '')
  const title = String(formData.get('title') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()
  const location = String(formData.get('location') ?? '').trim()
  const relatedPerson = String(formData.get('related_person') ?? '').trim()
  if (!['Suspicious Activity', 'Dispute or Disturbance', 'Property Damage', 'Safety Concern', 'Other'].includes(category) || title.length < 3 || title.length > 150 || description.length < 10 || description.length > 5000) {
    throw new Error('Please complete the incident report correctly.')
  }
  if (location.length > 150 || relatedPerson.length > 120) {
    throw new Error('One or more incident details are too long.')
  }
  const { error } = await supabase.from('security_incident_reports').insert({
    category, title, description, location: location || null,
    related_person: relatedPerson || null, reported_by: user.id,
  })
  if (error) {
    console.error('Incident report failed:', error.message)
    throw new Error('Could not submit the incident report.')
  }
  revalidatePath('/staff-portal/security')
  revalidatePath('/dashboard/security')
}
