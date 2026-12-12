import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Bell, CheckCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { NotificationBadge } from '@/components/ui/notification-badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  getNotificationVisual,
  resolveNotificationTarget,
} from './notification-utils'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from './notifications.hooks'
import type { NotificationItem } from './notifications.types'

export function NotificationBellDropdown({
  hasNewPulse = false,
}: {
  hasNewPulse?: boolean
}) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const unreadQuery = useUnreadNotificationCount()
  const notificationsQuery = useNotifications({ limit: 8, offset: 0 })
  const markReadMutation = useMarkNotificationRead()
  const markAllReadMutation = useMarkAllNotificationsRead()

  const unreadCount = unreadQuery.data ?? 0
  const items = notificationsQuery.data ?? []

  const handleOpenItem = (item: NotificationItem) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id)
    }
    setOpen(false)
    navigate(resolveNotificationTarget(item))
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground relative"
          aria-label={`Notifications (${unreadCount} unread)`}
        >
          <NotificationBadge unreadCount={unreadCount} pulse={hasNewPulse}>
            <Bell
              className={cn('size-4', hasNewPulse && 'animate-bell-ring text-primary')}
            />
          </NotificationBadge>
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[360px] p-0 sm:w-[396px]">
        <div className="border-border flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-foreground text-sm font-semibold">
              Notifications
            </span>
            {unreadCount > 0 ? (
              <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                {unreadCount} new
              </span>
            ) : null}
          </div>
          {unreadCount > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary h-7 px-2 text-xs"
              disabled={markAllReadMutation.isPending}
              onClick={() => markAllReadMutation.mutate()}
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </Button>
          ) : null}
        </div>

        <div className="max-h-[360px] overflow-y-auto">
          {notificationsQuery.isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <Skeleton className="size-8 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : notificationsQuery.isError ? (
            <div className="p-6 text-center">
              <p className="text-muted-foreground text-xs">
                Could not load notifications right now.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => void notificationsQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <div className="bg-surface-subtle text-muted-foreground mx-auto mb-3 flex size-10 items-center justify-center rounded-full">
                <Bell className="size-4" />
              </div>
              <p className="text-foreground text-sm font-medium">
                You&apos;re all caught up
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                New assignments, mentions, and updates will show up here.
              </p>
            </div>
          ) : (
            <div className="divide-border divide-y">
              {items.map((item) => {
                const { icon: Icon, bgClass } = getNotificationVisual(item.type)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenItem(item)}
                    className={cn(
                      'hover:bg-surface-subtle/90 flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors',
                      !item.isRead && 'bg-primary/[0.035]',
                    )}
                  >
                    <div
                      className={cn(
                        'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full',
                        bgClass,
                      )}
                    >
                      <Icon className="size-3.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-foreground truncate text-xs font-semibold">
                          {item.title}
                        </p>
                        {!item.isRead ? (
                          <span
                            className="bg-primary mt-1 size-2 shrink-0 rounded-full"
                            aria-label="Unread"
                          />
                        ) : null}
                      </div>
                      <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs leading-relaxed">
                        {item.message}
                      </p>
                      <p className="text-muted-foreground/80 mt-1 text-[11px] tabular-nums">
                        {formatDistanceToNow(new Date(item.createdAt), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="border-border bg-surface-subtle/60 border-t p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-primary hover:text-primary w-full justify-center text-xs font-medium"
            onClick={() => {
              setOpen(false)
              navigate('/notifications')
            }}
          >
            View all notifications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
