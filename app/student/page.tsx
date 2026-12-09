import type { Metadata } from 'next'

import { StudentPortal } from '@/components/student/student-portal'

export const metadata: Metadata = {
  title: 'Student Portal | NITER Girls Hostel',
  description: 'Room, rent, meal plan and complaints for NITER Girls Hostel residents.',
}

export default function StudentPortalPage() {
  return <StudentPortal />
}
