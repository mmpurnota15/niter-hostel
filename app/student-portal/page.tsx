import type { Metadata } from 'next'

import { StudentPortal } from '@/components/student/student-portal'
import { requireRole } from '@/utils/supabase/require-role'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Student Portal | NITER Girls Hostel',
  description: 'Room, rent, meal plan and complaints for NITER Girls Hostel residents.',
}

export default async function StudentPortalPage() {
  const user = await requireRole('student')
  const supabase = await createClient()

  const { data: roleRecord, error: roleError } = await supabase
    .from('user_roles')
    .select('university_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (roleError || !roleRecord?.university_id) {
    throw new Error('Your student account is not linked to a University ID.')
  }

  const { data: student, error: studentError } = await supabase
    .from('students')
    .select('full_name, room_id')
    .eq('university_id', roleRecord.university_id)
    .maybeSingle()

  if (studentError || !student) {
    throw new Error('Your student profile could not be found.')
  }

  let roomNo = 'Not assigned'
  if (student.room_id) {
    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .select('room_number')
      .eq('room_id', student.room_id)
      .maybeSingle()

    if (roomError) {
      console.error('Student room lookup failed:', roomError.message)
      throw new Error('Could not load your room information.')
    }
    roomNo = room?.room_number ?? 'Not assigned'
  }

  const { data: announcements, error: announcementsError } = await supabase
    .from('announcements')
    .select('announcement_id, title, content, created_at, expires_at')
    .eq('is_published', true)
    .or(`expires_at.is.null,expires_at.gte.${new Date().toISOString()}`)
    .order('created_at', { ascending: false })

  if (announcementsError) {
    console.error('Student announcements query failed:', announcementsError.message)
    throw new Error('Could not load hostel notices.')
  }

  return <StudentPortal studentName={student.full_name} roomNo={roomNo} announcements={announcements ?? []} />
}
