import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { CollapsibleSection } from '@/components/dashboard/collapsible-section'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type DashboardStudent = {
  student_id: number
  university_id: string
  full_name: string
  email: string
  department: string | null
  batch: string | null
  room_id: number | null
}

export function StudentsTable({ students }: { students: DashboardStudent[] }) {
  return (
    <div id="active-students" className="scroll-mt-24">
      <CollapsibleSection
        title="Students"
        description="Student records are hidden until you need to review them."
        count={students.length}
        itemLabel="Students"
      >
        <Card>
          <CardContent className="px-0 pt-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>University ID</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Room ID</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No student records yet.</TableCell></TableRow>
                ) : students.map((student) => (
                  <TableRow key={student.student_id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <InitialsAvatar name={student.full_name} />
                        <div className="min-w-0">
                          <p className="font-medium">{student.full_name}</p>
                          <p className="max-w-48 truncate text-xs text-muted-foreground">{student.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{student.university_id}</TableCell>
                    <TableCell>{student.department || '—'}</TableCell>
                    <TableCell>{student.batch || '—'}</TableCell>
                    <TableCell>{student.room_id ?? 'Not assigned'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </CollapsibleSection>
    </div>
  )
}
