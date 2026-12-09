import type { Metadata } from 'next'

import { StudentPortal } from '@/components/student/student-portal'
import { requireRole } from '@/utils/supabase/require-role'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Student Portal | NITER Girls Hostel',
  description: 'Room, rent, meal plan and complaints for NITER Girls Hostel residents.',
}

export default async function StudentPortalPage() {
  await requireRole('student')

  return <StudentPortal />
}
