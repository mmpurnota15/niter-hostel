import Link from 'next/link'
import { LogOut } from 'lucide-react'

import { ComplaintForm } from '@/components/student/complaint-form'
import { StudentStatusCards } from '@/components/student/student-status-cards'
import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { HostelLogo } from '@/components/hostel-logo'
import { buttonVariants } from '@/components/ui/button'
import { currentStudent, hostel, MEAL_PLAN_TOTAL } from '@/lib/hostel-data'
import { cn } from '@/lib/utils'

export function StudentPortal() {
  const firstName = currentStudent.name.split(' ')[0]

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <HostelLogo />
            <div className="leading-tight">
              <p className="text-sm font-semibold">{hostel.name}</p>
              <p className="text-xs text-muted-foreground">Student Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-l border-border pl-4">
            <InitialsAvatar name={currentStudent.name} className="size-9" />
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'text-muted-foreground')}
            >
              <LogOut aria-hidden="true" />
              Sign out
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 pb-28 sm:px-6 lg:py-10">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            Welcome, {firstName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Your room, yearly rent and monthly meal plan at a glance.
          </p>
        </div>

        <StudentStatusCards
          roomNo={currentStudent.roomNo}
          rentStatus={currentStudent.rentStatus}
          mealsLeft={currentStudent.mealsLeft}
          mealPlanTotal={MEAL_PLAN_TOTAL}
        />

        <ComplaintForm />
      </main>
    </div>
  )
}
