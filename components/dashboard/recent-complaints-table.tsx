import { ComplaintStatusBadge } from '@/components/dashboard/complaint-status-badge'
import { ResolvedComplaintsToggle } from '@/components/dashboard/resolved-complaints-toggle'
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
  const activeComplaints = complaints.filter((complaint) => complaint.status?.toLowerCase() !== 'resolved')
  const resolvedComplaints = complaints.filter((complaint) => complaint.status?.toLowerCase() === 'resolved')
  const pendingCount = activeComplaints.filter((complaint) => complaint.status?.toLowerCase() === 'pending').length
  const inProgressCount = activeComplaints.filter((complaint) => complaint.status?.toLowerCase() === 'in progress').length

  return (
    <Card id="recent-complaints" className="min-w-0 scroll-mt-24 overflow-hidden rounded-2xl border-[#dce6ef] shadow-[0_8px_26px_rgba(23,59,94,.055)]">
      <CardHeader className="border-b border-[#edf2f6] bg-[#fbfdff]">
        <CardTitle className="text-[#183650]">Complaint Overview</CardTitle>
        <CardDescription>Active issues need attention; resolved issues remain visible as history.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-8 px-0">
        <section className="space-y-3">
          <div className="px-6">
            <h3 className="font-semibold">Active Complaints</h3>
            <p className="text-xs text-muted-foreground">Assign or reassign staff for pending and in-progress complaints.</p>
          </div>
          <Table className="min-w-[760px]">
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
              {activeComplaints.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-20 text-center text-muted-foreground">No active complaints.</TableCell></TableRow>
              ) : activeComplaints.map((complaint) => (
                <TableRow key={complaint.complaint_id}>
                  <TableCell className="font-medium">{getStudentName(complaint.students)}</TableCell>
                  <TableCell className="whitespace-normal text-muted-foreground">{complaint.issue_description}</TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{new Date(complaint.date_filed).toLocaleDateString()}</TableCell>
                  <TableCell><ComplaintStatusBadge status={complaint.status ?? ''} /></TableCell>
                  <TableCell className="min-w-64">
                    <form action={assignComplaint} className="flex items-center gap-2">
                      <input type="hidden" name="complaint_id" value={complaint.complaint_id} />
                      <select name="staff_id" required defaultValue={complaint.assigned_staff_id?.toString() ?? ''} className="h-9 min-w-36 rounded-xl border border-[#d6e2ec] bg-white px-3 text-xs text-[#29465f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8eb2cf]">
                        <option value="" disabled>Choose staff</option>
                        {staff.map((member) => <option key={member.staff_id} value={member.staff_id}>{member.staff_name} · {member.sector ?? member.role ?? 'Staff'}</option>)}
                      </select>
                      <button disabled={staff.length === 0} className="h-9 rounded-xl bg-[#245B86] px-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#173B5E] disabled:opacity-50">{complaint.assigned_staff_id ? 'Update' : 'Assign'}</button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <ResolvedComplaintsToggle count={resolvedComplaints.length}>
          <div className="space-y-3">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Issue</TableHead>
                <TableHead>Date Filed</TableHead>
                <TableHead>Assigned Staff</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resolvedComplaints.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-20 text-center text-muted-foreground">No resolved complaints yet.</TableCell></TableRow>
              ) : resolvedComplaints.map((complaint) => {
                const assigned = staff.find((member) => member.staff_id === complaint.assigned_staff_id)
                return (
                  <TableRow key={complaint.complaint_id}>
                    <TableCell className="font-medium">{getStudentName(complaint.students)}</TableCell>
                    <TableCell className="whitespace-normal text-muted-foreground">{complaint.issue_description}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{new Date(complaint.date_filed).toLocaleDateString()}</TableCell>
                    <TableCell>{assigned?.staff_name ?? 'Not assigned'}</TableCell>
                    <TableCell><ComplaintStatusBadge status="resolved" /></TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          </div>
        </ResolvedComplaintsToggle>
      </CardContent>

      <CardFooter className="border-t border-[#edf2f6] bg-[#fbfdff]">
        <p className="text-sm text-muted-foreground">
          {pendingCount} pending · {inProgressCount} in progress · {resolvedComplaints.length} resolved in the latest {complaints.length} records
        </p>
      </CardFooter>
    </Card>
  )
}
