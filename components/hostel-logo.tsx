import { Building2 } from 'lucide-react'

import { cn } from '@/lib/utils'

type HostelLogoProps = {
  className?: string
}

export function HostelLogo({ className }: HostelLogoProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground',
        className,
      )}
    >
      <Building2 className="size-5" />
    </span>
  )
}
