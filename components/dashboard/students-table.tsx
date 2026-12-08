import { Eye, Pencil } from 'lucide-react'

import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { MealPlanProgress } from '@/components/dashboard/meal-plan-progress'
import { RentStatusBadge } from '@/components/dashboard/rent-status-badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { activeStudents, dashboardMetrics, MEAL_PLAN_TOTAL } from '@/lib/hostel-data'

export function StudentsTable() {
  return (
    <Card id="active-students" className="min-w-0 scroll-mt-24">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <CardTitle>Active Students</CardTitle>
          <CardDescription>Yearly rent and meal plan status for current residents</CardDescription>
        </div>
      </CardHeader>

      <CardContent className="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student Name</TableHead>
              <TableHead>Room No</TableHead>
              <TableHead>Yearly Rent</TableHead>
              <TableHead>Meal Plan</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activeStudents.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <InitialsAvatar name={student.name} />
                    <span className="font-medium">{student.name}</span>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-sm tabular-nums">{student.roomNo}</TableCell>
                <TableCell>
                  <RentStatusBadge status={student.rentStatus} />
                </TableCell>
                <TableCell>
                  <MealPlanProgress mealsLeft={student.mealsLeft} mealPlanTotal={MEAL_PLAN_TOTAL} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`View ${student.name}`}
                      title="View details"
                    >
                      <Eye />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${student.name}`}
                      title="Edit student"
                    >
                      <Pencil />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <CardFooter>
        <p className="text-sm text-muted-foreground">
          Showing {activeStudents.length} of {dashboardMetrics.totalStudents} students
        </p>
      </CardFooter>
    </Card>
  )
}
