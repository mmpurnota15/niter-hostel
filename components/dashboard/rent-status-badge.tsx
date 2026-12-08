import { CircleAlert, CircleCheck } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { RentStatus } from '@/lib/hostel-data'

export function RentStatusBadge({ status }: { status: RentStatus }) {
  if (status === 'paid') {
    return (
      <Badge variant="success">
        <CircleCheck aria-hidden="true" />
        Paid
      </Badge>
    )
  }

  return (
    <Badge variant="destructive">
      <CircleAlert aria-hidden="true" />
      Due
    </Badge>
  )
}
