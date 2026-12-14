import { ComplaintStatusBadge } from '@/components/dashboard/complaint-status-badge'
import { assignComplaint } from '@/app/dashboard/complaints/actions'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type DashboardComplaint = {
  complaint_id: number
  issue_description: string
  status: string | null
  date_filed: string
  students: { full_name: string } | { full_name: string }[] | null
  assigned_staff_id: number | null
}

function getStudentName(student: DashboardComplaint['students']) {
  if (Array.isArray(student)) return student[0]?.full_name ?? 'Unknown student'
  return student?.full_name ?? 'Unknown student'
}

type DashboardStaff = { staff_id: number; staff_name: string; staff_code: string; sector: string | null; role: string | null }

export function RecentComplaintsTable({ complaints, staff }: { complaints: DashboardComplaint[]; staff: DashboardStaff[] }) {
  const pendingCount = complaints.filter((complaint) => complaint.status?.toLowerCase() === 'pending').length
  const resolvedCount = complaints.filter((complaint) => complaint.status?.toLowerCase() === 'resolved').length

  return (
    <Card id="recent-complaints" className="min-w-0 scroll-mt-24">
      <CardHeader>
        <CardTitle>Recent Complaints</CardTitle>
        <CardDescription>Latest issues submitted by hostel residents</CardDescription>
      </CardHeader>

      <CardContent className="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student Name</TableHead>
              <TableHead>Issue</TableHead>
              <TableHead>Date Filed</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned Staff</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {complaints.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No complaints have been submitted yet.
                </TableCell>
              </TableRow>
            ) : (
              complaints.map((complaint) => (
                <TableRow key={complaint.complaint_id}>
                  <TableCell className="font-medium">{getStudentName(complaint.students)}</TableCell>
                  <TableCell className="whitespace-normal text-muted-foreground">
                    {complaint.issue_description}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {new Date(complaint.date_filed).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <ComplaintStatusBadge
                      status={complaint.status?.toLowerCase() === 'resolved' ? 'resolved' : complaint.status?.toLowerCase() === 'in progress' ? 'in_progress' : 'pending'}
                    />
                  </TableCell>
                  <TableCell className="min-w-64">
                    <form action={assignComplaint} className="flex items-center gap-2">
                      <input type="hidden" name="complaint_id" value={complaint.complaint_id} />
                      <select name="staff_id" required defaultValue={complaint.assigned_staff_id?.toString() ?? ''} className="h-9 min-w-36 rounded-md border border-input bg-background px-2 text-xs">
                        <option value="" disabled>Choose staff</option>
                        {staff.map((member) => <option key={member.staff_id} value={member.staff_id}>{member.staff_name} · {member.sector ?? member.role ?? 'Staff'}</option>)}
                      </select>
                      <button disabled={staff.length === 0} className="h-9 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground disabled:opacity-50">{complaint.assigned_staff_id ? 'Update' : 'Assign'}</button>
                    </form>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>

      <CardFooter>
        <p className="text-sm text-muted-foreground">
          {pendingCount} pending · {resolvedCount} resolved in the latest {complaints.length} records
        </p>
      </CardFooter>
    </Card>
  )
}
