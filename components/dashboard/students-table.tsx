import Link from 'next/link'
import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { CollapsibleSection } from '@/components/dashboard/collapsible-section'
import { StudentRoomAssignment } from '@/components/dashboard/student-room-assignment'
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

type RoomOption = { room_id: number; room_number: string; available_beds: number }

export function StudentsTable({
  students,
  roomNumbers,
  roomOptions,
}: {
  students: DashboardStudent[]
  roomNumbers: Record<string, string>
  roomOptions: RoomOption[]
}) {
  return (
    <div id="active-students" className="scroll-mt-24">
      <CollapsibleSection
        title="Students"
        description="Student records are hidden until you need to review them."
        count={students.length}
        itemLabel="Students"
      >
        <Card className="overflow-hidden rounded-2xl border-[#dce6ef] shadow-[0_6px_22px_rgba(23,59,94,.045)]">
          <CardContent className="overflow-x-auto px-0 pt-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>University ID</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Room</TableHead>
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
                          <Link href={`/dashboard/students/${student.student_id}`} className="font-semibold text-[#245B86] transition-colors hover:text-[#173B5E] hover:underline">{student.full_name}</Link>
                          <p className="max-w-48 truncate text-xs text-muted-foreground">{student.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{student.university_id}</TableCell>
                    <TableCell>{student.department || '—'}</TableCell>
                    <TableCell>{student.batch || '—'}</TableCell>
                    <TableCell>
                      {student.room_id !== null ? (
                        <span className="text-sm font-medium">Room {roomNumbers[String(student.room_id)] ?? student.room_id}</span>
                      ) : (
                        <StudentRoomAssignment studentId={student.student_id} rooms={roomOptions} />
                      )}
                    </TableCell>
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
