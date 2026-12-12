import { ReactNode } from 'react'

export interface NotificationBadgeProps {
    unreadCount: number
    children: ReactNode
}

export function NotificationBadge({ unreadCount, children }: NotificationBadgeProps) {
    const hasUnread = unreadCount > 0
    return (
        <span className="relative inline-flex items-center">
            {children}
            {hasUnread && (
                <span
                    className="absolute -top-1 -right-1 rounded-full bg-red-500 text-xs text-white px-2 py-1"
                >
                    {unreadCount}
                </span>
            )}
        </span>
    )
}
