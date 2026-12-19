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
        <div className="rounded-2xl border border-dashed border-[#cbdacc] bg-[#f8faf7] p-8 text-center">
          <p className="font-medium">You're all caught up</p>
          <p className="mt-1 text-sm text-muted-foreground">There are no active hostel notices right now.</p>
        </div>
      ) : announcements.map((item) => (
        <article key={item.announcement_id} className="relative space-y-4 overflow-hidden rounded-2xl border border-[#e0e8df] bg-white p-5 shadow-[0_6px_22px_rgba(24,55,39,.045)] transition-shadow hover:shadow-[0_10px_28px_rgba(24,55,39,.075)] sm:p-6">
          <div className="absolute inset-y-0 left-0 w-1.5 bg-[#3d8058]" />
          <div className="flex flex-wrap items-start justify-between gap-3 pl-1">
            <h3 className="font-semibold tracking-tight">{item.title}</h3>
            <span className="shrink-0 rounded-full bg-[#eaf4ec] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#326447]">Hostel notice</span>
          </div>
          <p className="whitespace-pre-wrap pl-1 text-sm leading-6 text-foreground/90">{item.content}</p>
          <p className="border-t border-border/70 pl-1 pt-3 text-xs text-muted-foreground">Posted {new Date(item.created_at).toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka' })}{item.expires_at ? ` · Valid through ${new Date(item.expires_at).toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka' })}` : ''}</p>
        </article>
      ))}
    </section>
  )
}
