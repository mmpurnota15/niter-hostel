import { BedDouble, CreditCard, UtensilsCrossed, type LucideIcon } from 'lucide-react'

import { RentStatusBadge } from '@/components/dashboard/rent-status-badge'
import { Card, CardContent } from '@/components/ui/card'
import type { RentStatus } from '@/lib/hostel-data'
import { cn } from '@/lib/utils'

type StudentStatusCardsProps = {
  roomNo: string
  rentStatus: RentStatus
  mealsLeft: number
  mealPlanTotal: number
}

function CardIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
      <Icon aria-hidden="true" className="size-5" />
    </span>
  )
}

export function StudentStatusCards({
  roomNo,
  rentStatus,
  mealsLeft,
  mealPlanTotal,
}: StudentStatusCardsProps) {
  const mealPercentage = Math.round((mealsLeft / mealPlanTotal) * 100)
  const isLowBalance = mealPercentage <= 20

  return (
    <section aria-label="Your status" className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardContent className="flex h-full flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm font-medium text-muted-foreground">Room Number</p>
            <CardIcon icon={BedDouble} />
          </div>
          <p className="font-mono text-4xl font-semibold tracking-tight">{roomNo}</p>
          <p className="mt-auto text-sm text-muted-foreground">Your assigned room</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex h-full flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm font-medium text-muted-foreground">Yearly Rent Status</p>
            <CardIcon icon={CreditCard} />
          </div>
          <div>
            <RentStatusBadge status={rentStatus} />
          </div>
          <p className="mt-auto text-sm text-muted-foreground">
            {rentStatus === 'paid'
              ? 'Your yearly rent is settled.'
              : 'Please clear your yearly rent with the warden.'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex h-full flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm font-medium text-muted-foreground">Meal Tracker</p>
            <CardIcon icon={UtensilsCrossed} />
          </div>
          <p className="text-4xl font-semibold tabular-nums">
            {mealsLeft}
            <span className="text-lg font-medium text-muted-foreground">/{mealPlanTotal}</span>
          </p>
          <div
            role="progressbar"
            aria-label="Meals left this month"
            aria-valuemin={0}
            aria-valuemax={mealPlanTotal}
            aria-valuenow={mealsLeft}
            aria-valuetext={`${mealsLeft} of ${mealPlanTotal} meals left`}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className={cn(
                'h-full rounded-full transition-all',
                isLowBalance ? 'bg-destructive' : 'bg-primary',
              )}
              style={{ width: `${mealPercentage}%` }}
            />
          </div>
          <p className="mt-auto text-sm text-muted-foreground">Meals left this month</p>
        </CardContent>
      </Card>
    </section>
  )
}
