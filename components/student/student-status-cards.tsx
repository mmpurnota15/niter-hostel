import Link from 'next/link'
import { BedDouble, CreditCard, UtensilsCrossed, type LucideIcon } from 'lucide-react'

import { RentStatusBadge } from '@/components/dashboard/rent-status-badge'
import { Card, CardContent } from '@/components/ui/card'
import type { RentStatus } from '@/lib/hostel-data'

type StudentStatusCardsProps = {
  roomNo: string
  rentStatus: RentStatus | null
  mealHref: string
}

function CardIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
      <Icon aria-hidden="true" className="size-5" />
    </span>
  )
}

export function StudentStatusCards({ roomNo, rentStatus, mealHref }: StudentStatusCardsProps) {
  return (
    <section aria-label="Your status" className="grid gap-4 md:grid-cols-3">
      <Card className="border-border/70 bg-card shadow-sm transition-shadow hover:shadow-md">
        <CardContent className="flex h-full flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm font-medium text-muted-foreground">Room Number</p>
            <CardIcon icon={BedDouble} />
          </div>
          <p className="font-mono text-3xl font-semibold tracking-tight">{roomNo}</p>
          <p className="mt-auto text-sm text-muted-foreground">{roomNo === 'Not assigned' ? 'No room has been assigned yet.' : 'Your assigned room'}</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex h-full flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm font-medium text-muted-foreground">Yearly Rent Status</p>
            <CardIcon icon={CreditCard} />
          </div>
          <div>
            {rentStatus ? <RentStatusBadge status={rentStatus} /> : <p className="font-semibold">Not recorded</p>}
          </div>
          <p className="mt-auto text-sm text-muted-foreground">
            {rentStatus === 'paid' ? 'Your yearly rent is settled.' : rentStatus === 'due' ? 'Please clear your yearly rent with the warden.' : 'Rent payment tracking is not connected yet.'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex h-full flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm font-medium text-muted-foreground">Meal Tracker</p>
            <CardIcon icon={UtensilsCrossed} />
          </div>
          <p className="text-lg font-semibold">Meal collection</p>
          <p className="text-sm text-muted-foreground">Check today's lunch and dinner status and your recent meal history.</p>
          <Link href={mealHref} className="mt-auto text-sm font-medium text-primary underline underline-offset-4">View meal records</Link>
        </CardContent>
      </Card>
    </section>
  )
}
