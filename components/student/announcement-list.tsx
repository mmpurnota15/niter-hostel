type Announcement = {
  announcement_id: number
  title: string
  content: string
  created_at: string
  expires_at: string | null
}

export function AnnouncementList({ announcements }: { announcements: Announcement[] }) {
  return (
    <section className="space-y-4">
      {announcements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/70 p-7 text-center">
          <p className="font-medium">You're all caught up</p>
          <p className="mt-1 text-sm text-muted-foreground">There are no active hostel notices right now.</p>
        </div>
      ) : announcements.map((item) => (
        <article key={item.announcement_id} className="relative space-y-3 overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
          <div className="absolute inset-y-0 left-0 w-1 bg-primary/70" />
          <div className="flex flex-wrap items-start justify-between gap-3 pl-1">
            <h3 className="font-semibold tracking-tight">{item.title}</h3>
            <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-secondary-foreground">Hostel notice</span>
          </div>
          <p className="whitespace-pre-wrap pl-1 text-sm leading-6 text-foreground/90">{item.content}</p>
          <p className="border-t border-border/70 pl-1 pt-3 text-xs text-muted-foreground">Posted {new Date(item.created_at).toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka' })}{item.expires_at ? ` · Valid through ${new Date(item.expires_at).toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka' })}` : ''}</p>
        </article>
      ))}
    </section>
  )
}
