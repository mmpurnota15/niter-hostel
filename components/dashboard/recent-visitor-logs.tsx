import { Clock } from 'lucide-react'

import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { recentVisitorLogs } from '@/lib/hostel-data'

export function RecentVisitorLogs() {
  return (
    <Card className="rounded-2xl border-[#e0e8df] shadow-[0_8px_26px_rgba(24,55,39,.05)]">
      <CardHeader>
        <CardTitle>Visitor Logs</CardTitle>
        <CardDescription>Latest check-ins at the front desk</CardDescription>
      </CardHeader>

      <CardContent>
        <ol className="divide-y divide-[#edf1eb]">
          {recentVisitorLogs.map((visitor) => (
            <li key={visitor.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
              <InitialsAvatar name={visitor.name} className="size-9 text-xs" />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="truncate text-sm font-medium">{visitor.name}</p>
                <p className="text-xs text-pretty text-muted-foreground">{visitor.visitingLabel}</p>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums text-muted-foreground">
                <Clock aria-hidden="true" className="size-3.5" />
                <span>
                  <span className="sr-only">Checked in at </span>
                  {visitor.checkInTime}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}
