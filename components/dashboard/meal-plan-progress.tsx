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
    <div className="w-44 space-y-2.5">
      <p className="text-sm font-semibold tracking-tight text-[#244b36] tabular-nums">
        {`${mealsLeft}/${mealPlanTotal} Meals Left`}
      </p>
      <div
        role="progressbar"
        aria-label="Meals left in plan"
        aria-valuemin={0}
        aria-valuemax={mealPlanTotal}
        aria-valuenow={mealsLeft}
        aria-valuetext={`${mealsLeft} of ${mealPlanTotal} meals left`}
        className="h-2 overflow-hidden rounded-full bg-[#e8eee7]"
      >
        <div
          className={cn('h-full rounded-full transition-all duration-300', isLowBalance ? 'bg-destructive' : 'bg-primary')}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
