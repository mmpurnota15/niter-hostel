import Link from 'next/link'
import { Sparkles, UtensilsCrossed, Settings, LogOut } from 'lucide-react'
import { SignOutButton } from '@/components/auth/sign-out-button'

import { ComplaintForm } from '@/components/student/complaint-form'
import { AnnouncementList } from '@/components/student/announcement-list'
import { StudentStatusCards } from '@/components/student/student-status-cards'
import { InitialsAvatar } from '@/components/dashboard/initials-avatar'
import { HostelLogo } from '@/components/hostel-logo'
import { buttonVariants } from '@/components/ui/button'
import { hostel } from '@/lib/hostel-data'
import { cn } from '@/lib/utils'

type StudentPortalProps = { studentName: string; roomNo: string; announcements: { announcement_id: number; title: string; content: string; created_at: string; expires_at: string | null }[] }

export function StudentPortal({ studentName, roomNo, announcements }: StudentPortalProps) {
  const firstName = studentName.split(' ')[0]
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-card/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3"><HostelLogo /><div className="leading-tight"><p className="text-sm font-bold tracking-tight">{hostel.name}</p><p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Student Portal</p></div></div>
          <div className="flex items-center gap-2 sm:gap-3">
            <InitialsAvatar name={studentName} className="size-9 ring-2 ring-secondary" />
            <Link href="/student-portal/meals" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition hover:bg-secondary"><UtensilsCrossed className="size-4" /> <span className="hidden sm:inline">My meals</span></Link>
            <Link href="/account-settings" aria-label="Account settings" title="Account settings" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground sm:inline-flex"><Settings className="mr-2 size-4" />Account settings</Link>
            <div className="rounded-lg border border-border bg-card px-1"><SignOutButton /></div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 pb-28 sm:px-6 lg:py-10">
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#102B46] via-[#173B5E] to-[#245B86] px-6 py-8 text-white shadow-lg shadow-[#173B5E]/10 sm:px-9 sm:py-10">
          
          
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D8E8F5]"><Sparkles className="size-4" /> Resident dashboard</div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-[34px]">Welcome back, {firstName}!</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">Your room information, meal balance, collection status and hostel notices—all in one place.</p>
          <div className="mt-5 flex flex-wrap gap-2"><Link href="/student-portal/meals" className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#173B5E] transition hover:bg-[#edf4fa]"><UtensilsCrossed className="size-4" /> View meal balance <span aria-hidden="true">→</span></Link><Link href="/account-settings" className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/[0.08] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.14]"><Settings className="size-4" /> Account settings</Link></div>
        </section>
        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold tracking-tight">Your hostel overview</h2><p className="text-sm text-muted-foreground">Room, rent and meal details at a glance.</p></div>
          <StudentStatusCards roomNo={roomNo} rentStatus={null} mealHref="/student-portal/meals" />
        </section>
        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold tracking-tight">Hostel notices</h2><p className="text-sm text-muted-foreground">Updates and announcements from the hostel administration.</p></div>
          <AnnouncementList announcements={announcements} />
        </section>
        <section className="space-y-3">
          <div><h2 className="text-lg font-semibold tracking-tight">Need assistance?</h2><p className="text-sm text-muted-foreground">Submit a complaint so the hostel team can follow up.</p></div>
          <ComplaintForm />
        </section>
      </main>
    </div>
  )
}
