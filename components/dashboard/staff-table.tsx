import Link from 'next/link'
import { CollapsibleSection } from '@/components/dashboard/collapsible-section'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type DashboardStaff = {
  staff_id: number
  staff_name: string
  staff_code: string
  sector: string | null
  role: string | null
}

export function StaffTable({ staff }: { staff: DashboardStaff[] }) {
  return (
    <div id="staff-directory" className="scroll-mt-24">
      <CollapsibleSection
        title="Staff"
        description="Staff directory, grouped here so the dashboard stays compact."
        count={staff.length}
        itemLabel="Staff"
      >
        <Card>
          <CardContent className="px-0 pt-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff Name</TableHead>
                  <TableHead>Staff Code</TableHead>
                  <TableHead>Sector</TableHead>
                  <TableHead>Position</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No staff records yet.</TableCell></TableRow>
                ) : staff.map((member) => (
                  <TableRow key={member.staff_id}>
                    <TableCell><Link href={`/dashboard/staff/${member.staff_id}`} className="font-medium hover:text-primary hover:underline">{member.staff_name}</Link></TableCell>
                    <TableCell className="font-mono text-sm">{member.staff_code}</TableCell>
                    <TableCell>{member.sector ?? '—'}</TableCell>
                    <TableCell>{member.role ?? '—'}</TableCell>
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
