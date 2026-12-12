import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface NotificationBadgeProps {
  unreadCount: number
  pulse?: boolean
  children: ReactNode
}

export function NotificationBadge({
  unreadCount,
  pulse = false,
  children,
}: NotificationBadgeProps) {
  const hasUnread = unreadCount > 0
  const label = unreadCount > 99 ? '99+' : String(unreadCount)

  return (
    <span className="relative inline-flex items-center">
      {children}
      {hasUnread ? (
        <span
          className={cn(
            'bg-error text-error-foreground ring-surface pointer-events-none absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-semibold tabular-nums ring-2',
            pulse && 'animate-pulse',
          )}
        >
          {label}
        </span>
      ) : null}
    </span>
  )
}
