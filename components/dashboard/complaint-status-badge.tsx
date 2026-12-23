import { CircleCheck, Clock, LoaderCircle } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { ComplaintStatus } from '@/lib/hostel-data'

export function ComplaintStatusBadge({ status }: { status: ComplaintStatus | string }) {
  const normalized = status.trim().toLowerCase().replace(/[_-]/g, ' ')

  if (normalized === 'in progress') {
    return (
      <Badge variant="secondary">
        <LoaderCircle aria-hidden="true" />
        In Progress
      </Badge>
    )
  }

  if (normalized === 'resolved') {
    return (
      <Badge variant="success">
        <CircleCheck aria-hidden="true" />
        Resolved
      </Badge>
    )
  }

  if (normalized === 'pending') {
    return (
      <Badge variant="pending">
        <Clock aria-hidden="true" />
        Pending
      </Badge>
    )
  }

  return <Badge variant="outline">{status.trim() || 'Unknown status'}</Badge>
}
