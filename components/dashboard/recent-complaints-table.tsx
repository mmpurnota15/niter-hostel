import { ComplaintStatusBadge } from '@/components/dashboard/complaint-status-badge'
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
}

function getStudentName(student: DashboardComplaint['students']) {
  if (Array.isArray(student)) return student[0]?.full_name ?? 'Unknown student'
  return student?.full_name ?? 'Unknown student'
}

export function RecentComplaintsTable({ complaints }: { complaints: DashboardComplaint[] }) {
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
            </TableRow>
          </TableHeader>
          <TableBody>
            {complaints.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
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
                      status={complaint.status?.toLowerCase() === 'resolved' ? 'resolved' : 'pending'}
                    />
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
