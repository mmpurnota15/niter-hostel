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
import { recentComplaints } from '@/lib/hostel-data'

export function RecentComplaintsTable() {
  const pendingCount = recentComplaints.filter((complaint) => complaint.status === 'pending').length
  const resolvedCount = recentComplaints.length - pendingCount

  return (
    <Card id="recent-complaints" className="min-w-0 scroll-mt-24">
      <CardHeader>
        <CardTitle>Recent Complaints</CardTitle>
        <CardDescription>Issues raised by residents and their current status</CardDescription>
      </CardHeader>

      <CardContent className="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student Name</TableHead>
              <TableHead>Issue</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentComplaints.map((complaint) => (
              <TableRow key={complaint.id}>
                <TableCell>
                  <span className="font-medium">{complaint.studentName}</span>
                </TableCell>
                <TableCell className="whitespace-normal text-muted-foreground">
                  {complaint.issue}
                </TableCell>
                <TableCell>
                  <ComplaintStatusBadge status={complaint.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <CardFooter>
        <p className="text-sm text-muted-foreground">
          {pendingCount} pending · {resolvedCount} resolved
        </p>
      </CardFooter>
    </Card>
  )
}
