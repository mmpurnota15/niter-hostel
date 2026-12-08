import { cn } from '@/lib/utils'

type MealPlanProgressProps = {
  mealsLeft: number
  mealPlanTotal: number
}

const LOW_BALANCE_THRESHOLD = 0.2

export function MealPlanProgress({ mealsLeft, mealPlanTotal }: MealPlanProgressProps) {
  const remaining = mealsLeft / mealPlanTotal
  const percentage = Math.round(remaining * 100)
  const isLowBalance = remaining <= LOW_BALANCE_THRESHOLD

  return (
    <div className="w-40 space-y-2">
      <p className="text-sm font-medium tabular-nums">
        {`${mealsLeft}/${mealPlanTotal} Meals Left`}
      </p>
      <div
        role="progressbar"
        aria-label="Meals left in plan"
        aria-valuemin={0}
        aria-valuemax={mealPlanTotal}
        aria-valuenow={mealsLeft}
        aria-valuetext={`${mealsLeft} of ${mealPlanTotal} meals left`}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn('h-full rounded-full transition-all', isLowBalance ? 'bg-destructive' : 'bg-primary')}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
