import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DetailRowProps {
  icon?: LucideIcon
  label: string
  children: ReactNode
  className?: string
}

export function DetailRow({
  icon: Icon,
  label,
  children,
  className,
}: DetailRowProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 py-2.5 text-sm',
        className,
      )}
    >
      <span className="text-muted-foreground flex items-center gap-2">
        {Icon ? <Icon className="size-3.5 shrink-0" aria-hidden="true" /> : null}
        <span>{label}</span>
      </span>
      <span className="text-foreground text-right font-medium">{children}</span>
    </div>
  )
}

export function DetailList({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('divide-border divide-y', className)}>{children}</div>
  )
}
