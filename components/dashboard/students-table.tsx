import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
    <Card id="active-students" className="min-w-0 scroll-mt-24">
      <CardHeader>
        <CardTitle>Registered Students</CardTitle>
        <CardDescription>Latest student records saved in the hostel database</CardDescription>
      </CardHeader>

      <CardContent className="px-0">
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
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No student records yet. Add a student to see them here.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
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
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>

      <CardFooter>
        <p className="text-sm text-muted-foreground">
          Showing {students.length} recent {students.length === 1 ? 'record' : 'records'}
        </p>
      </CardFooter>
    </Card>
  )
}
