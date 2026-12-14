import { CircleCheck, Clock, LoaderCircle } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { ComplaintStatus } from '@/lib/hostel-data'

export function ComplaintStatusBadge({ status }: { status: ComplaintStatus }) {
  if (status === 'in_progress') {
    return (
      <Badge variant="secondary">
        <LoaderCircle aria-hidden="true" />
        In Progress
      </Badge>
    )
  }

  if (status === 'resolved') {
    return (
      <Badge variant="success">
        <CircleCheck aria-hidden="true" />
        Resolved
      </Badge>
    )
  }

  return (
    <Badge variant="pending">
      <Clock aria-hidden="true" />
      Pending
    </Badge>
  )
}
