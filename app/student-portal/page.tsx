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

  return <StudentPortal studentName={student.full_name} roomNo={roomNo} />
}
