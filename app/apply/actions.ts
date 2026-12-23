'use server'

import { createServiceClient } from '@/utils/supabase/service'

export type AdmissionFormState = { error?: string; success?: string }

const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png'])
const maxFileSize = 5 * 1024 * 1024

function readText(formData: FormData, name: string) {
  return String(formData.get(name) ?? '').trim()
}

function fileExtension(file: File) {
  if (file.type === 'application/pdf') return 'pdf'
  if (file.type === 'image/png') return 'png'
  return 'jpg'
}

export async function submitAdmissionApplication(
  _previousState: AdmissionFormState,
  formData: FormData,
): Promise<AdmissionFormState> {
  if (readText(formData, 'website')) return { success: 'Thank you. Your application has been received.' }

  const applicant = {
    university_id: readText(formData, 'university_id').toUpperCase(),
    full_name: readText(formData, 'full_name'),
    email: readText(formData, 'email').toLowerCase(),
    phone: readText(formData, 'phone'),
    date_of_birth: readText(formData, 'date_of_birth'),
    department: readText(formData, 'department'),
    batch: readText(formData, 'batch'),
    present_address: readText(formData, 'present_address'),
    guardian_name: readText(formData, 'guardian_name'),
    guardian_phone: readText(formData, 'guardian_phone'),
    emergency_contact: readText(formData, 'emergency_contact'),
    preferred_room_type: readText(formData, 'preferred_room_type'),
    blood_group: readText(formData, 'blood_group'),
  }

  if (
    !applicant.university_id ||
    !applicant.full_name ||
    !applicant.email ||
    !applicant.phone ||
    !applicant.department ||
    !applicant.batch ||
    !applicant.present_address ||
    !applicant.guardian_name ||
    !applicant.guardian_phone
  ) {
    return { error: 'Please complete all required fields.' }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicant.email)) {
    return { error: 'Please enter a valid email address.' }
  }

  const idCard = formData.get('student_id_document')
  const identityDocument = formData.get('identity_document')
  if (!(idCard instanceof File) || idCard.size === 0) {
    return { error: 'Please upload a photo or PDF of your university ID card.' }
  }

  const files = [
    { key: 'university_id_card', file: idCard },
    ...(identityDocument instanceof File && identityDocument.size > 0
      ? [{ key: 'identity_document', file: identityDocument }]
      : []),
  ]

  for (const item of files) {
    if (!allowedTypes.has(item.file.type)) {
      return { error: 'Documents must be PDF, JPG or PNG files.' }
    }
    if (item.file.size > maxFileSize) {
      return { error: 'Each document must be 5 MB or smaller.' }
    }
  }

  const supabase = createServiceClient()
  const uploadedPaths: string[] = []
  const documentPaths: Record<string, string> = {}

  try {
    for (const item of files) {
      const path = `${applicant.university_id}/${crypto.randomUUID()}-${item.key}.${fileExtension(item.file)}`
      const { error: uploadError } = await supabase.storage
        .from('admission-documents')
        .upload(path, item.file, { contentType: item.file.type, upsert: false })

      if (uploadError) throw new Error('A document could not be uploaded. Please try again.')
      uploadedPaths.push(path)
      documentPaths[item.key] = path
    }

    const { error: submitError } = await supabase.rpc('submit_hostel_application', {
      p_university_id: applicant.university_id,
      p_full_name: applicant.full_name,
      p_email: applicant.email,
      p_phone: applicant.phone,
      p_department: applicant.department,
      p_batch: applicant.batch,
      p_guardian_name: applicant.guardian_name,
      p_guardian_phone: applicant.guardian_phone,
      p_submission_data: applicant,
      p_document_paths: documentPaths,
    })

    if (submitError) {
      if (uploadedPaths.length) {
        await supabase.storage.from('admission-documents').remove(uploadedPaths)
      }
      const message = submitError.message.toLowerCase()
      if (message.includes('already exists') || message.includes('already has')) {
        return { error: submitError.message }
      }
      console.error('Admission submission failed:', submitError.message)
      return { error: 'We could not submit your application. Please check your details and try again.' }
    }

    return {
      success: 'Your application has been submitted successfully. The Warden will review it. If any information is missing, you may be asked to submit a corrected application using the same University ID.',
    }
  } catch (error) {
    if (uploadedPaths.length) {
      await supabase.storage.from('admission-documents').remove(uploadedPaths)
    }
    console.error('Admission document upload failed:', error)
    return { error: error instanceof Error ? error.message : 'Could not submit the application. Please try again.' }
  }
}
