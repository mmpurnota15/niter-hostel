import { CircleCheck, Clock } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { ComplaintStatus } from '@/lib/hostel-data'

export function ComplaintStatusBadge({ status }: { status: ComplaintStatus }) {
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
