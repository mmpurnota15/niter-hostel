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
        title="Student directory"
        description="Browse resident records, open a student profile or assign an available room."
        count={students.length}
        itemLabel="Students"
      >
        <Card className="overflow-hidden rounded-2xl border-[#dce6ef] shadow-[0_6px_22px_rgba(23,59,94,.045)]">
          <CardContent className="overflow-x-auto p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-[#e4ebf2] bg-[#f5f8fc] hover:bg-[#f5f8fc]">
                  <TableHead className="h-12 pl-5 text-xs font-semibold uppercase tracking-wide text-[#52718e]">Student</TableHead>
                  <TableHead className="h-12 text-xs font-semibold uppercase tracking-wide text-[#52718e]">University ID</TableHead>
                  <TableHead className="h-12 text-xs font-semibold uppercase tracking-wide text-[#52718e]">Department</TableHead>
                  <TableHead className="h-12 text-xs font-semibold uppercase tracking-wide text-[#52718e]">Batch</TableHead>
                  <TableHead className="h-12 pr-5 text-xs font-semibold uppercase tracking-wide text-[#52718e]">Room assignment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-36 text-center">
                      <div className="mx-auto flex max-w-xs flex-col items-center gap-2">
                        <span className="flex size-10 items-center justify-center rounded-full bg-[#e8f0f7] text-lg" aria-hidden="true">👩‍🎓</span>
                        <p className="font-medium text-[#173b5e]">No student records yet</p>
                        <p className="text-xs text-muted-foreground">Use the form above to register the first hostel resident.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : students.map((student) => (
                  <TableRow key={student.student_id} className="border-[#edf1f5] transition-colors hover:bg-[#f8fbfe]">
                    <TableCell className="py-3 pl-5">
                      <div className="flex min-w-48 items-center gap-3">
                        <InitialsAvatar name={student.full_name} />
                        <div className="min-w-0">
                          <Link href={`/dashboard/students/${student.student_id}`} className="font-semibold text-[#245B86] transition-colors hover:text-[#173B5E] hover:underline">{student.full_name}</Link>
                          <p className="max-w-48 truncate text-xs text-muted-foreground">{student.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-slate-600">{student.university_id}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-slate-600">{student.department || '—'}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-slate-600">{student.batch || '—'}</TableCell>
                    <TableCell className="min-w-40 py-3 pr-5">
                      {student.room_id !== null ? (
                        <span className="inline-flex items-center rounded-full bg-[#e8f0f7] px-3 py-1 text-xs font-semibold text-[#245b86]">Room {roomNumbers[String(student.room_id)] ?? student.room_id}</span>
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
