import { useMemo, useState } from 'react'
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns'
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { EmptyState } from '@/components/common/empty-state'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { ErrorState } from '@/components/feedback/error-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toApiError } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import {
  getNotificationVisual,
  resolveNotificationTarget,
} from '../notification-utils'
import {
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from '../notifications.hooks'
import type { NotificationItem } from '../notifications.types'

type FilterTab = 'all' | 'unread' | 'read'

function groupNotificationsByDay(items: NotificationItem[]) {
  const groups: { label: string; items: NotificationItem[] }[] = [
    { label: 'Today', items: [] },
    { label: 'Yesterday', items: [] },
    { label: 'Earlier', items: [] },
  ]

  for (const item of items) {
    const date = new Date(item.createdAt)
    if (isToday(date)) {
      groups[0].items.push(item)
    } else if (isYesterday(date)) {
      groups[1].items.push(item)
    } else {
      groups[2].items.push(item)
    }
  }

  return groups.filter((group) => group.items.length > 0)
}

function formatEntityLabel(entityType: string): string {
  switch (entityType) {
    case 'workspace':
      return 'Workspace'
    case 'project':
      return 'Project'
    case 'issue':
      return 'Issue'
    default:
      return entityType
  }
}

export function NotificationsPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [limit, setLimit] = useState(25)

  const unreadQuery = useUnreadNotificationCount()
  const unreadCount = unreadQuery.data ?? 0

  const queryParams = useMemo(
    () => ({
      isRead:
        activeTab === 'all' ? undefined : activeTab === 'read',
      sortBy: 'createdAt' as const,
      sortOrder: 'desc' as const,
      limit,
      offset: 0,
    }),
    [activeTab, limit],
  )

  const notificationsQuery = useNotifications(queryParams)
  const markReadMutation = useMarkNotificationRead()
  const markAllReadMutation = useMarkAllNotificationsRead()
  const deleteMutation = useDeleteNotification()

  const items = useMemo(
    () => notificationsQuery.data ?? [],
    [notificationsQuery.data],
  )
  const grouped = useMemo(() => groupNotificationsByDay(items), [items])

  const handleTabChange = (value: string) => {
    setActiveTab(value as FilterTab)
    setLimit(25)
  }

  const handleOpenNotification = (item: NotificationItem) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id)
    }
    navigate(resolveNotificationTarget(item))
  }

  return (
    <PageContainer size="default">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Stay updated with your workspace and project activities."
        badge={
          unreadCount > 0 ? (
            <Badge variant="default" className="tabular-nums">
              {unreadCount} unread
            </Badge>
          ) : (
            <Badge variant="neutral">All caught up</Badge>
          )
        }
        actions={
          unreadCount > 0 ? (
            <Button
              size="sm"
              variant="outline"
              disabled={markAllReadMutation.isPending}
              onClick={() => markAllReadMutation.mutate()}
            >
              <CheckCheck />
              Mark all as read
            </Button>
          ) : null
        }
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">
              Unread
              {unreadCount > 0 ? (
                <span className="ml-1 rounded-full bg-white/20 px-1.5 text-[10px] tabular-nums">
                  {unreadCount}
                </span>
              ) : null}
            </TabsTrigger>
            <TabsTrigger value="read">Read</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {notificationsQuery.isLoading ? (
        <Card className="py-0">
          <CardContent className="divide-border divide-y p-0">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-4 p-5">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-3.5 w-full max-w-md" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : notificationsQuery.isError ? (
        <ErrorState
          message={toApiError(notificationsQuery.error).message}
          onRetry={() => void notificationsQuery.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={
            activeTab === 'unread'
              ? 'No unread notifications'
              : activeTab === 'read'
                ? 'No read notifications yet'
                : 'No notifications yet'
          }
          description={
            activeTab === 'unread'
              ? 'You have read all of your recent updates.'
              : 'When teammates assign issues, mention you, or update projects, you will see them here.'
          }
          action={
            activeTab !== 'all' ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleTabChange('all')}
              >
                Show all notifications
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.label} className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                  {group.label}
                </h2>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {group.items.length}
                </span>
              </div>

              <Card className="overflow-hidden py-0">
                <CardContent className="divide-border divide-y p-0">
                  {group.items.map((item) => {
                    const { icon: Icon, bgClass } = getNotificationVisual(
                      item.type,
                    )
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          'group flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-5',
                          !item.isRead
                            ? 'bg-primary/[0.035] hover:bg-primary/[0.055]'
                            : 'hover:bg-surface-subtle/80',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenNotification(item)}
                          className="flex min-w-0 flex-1 cursor-pointer items-start gap-3.5 text-left"
                        >
                          <div
                            className={cn(
                              'mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full',
                              bgClass,
                            )}
                          >
                            <Icon className="size-4" aria-hidden="true" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {!item.isRead ? (
                                <span
                                  className="bg-primary size-2 shrink-0 rounded-full"
                                  aria-label="Unread"
                                />
                              ) : null}
                              <span className="text-foreground text-sm font-semibold">
                                {item.title}
                              </span>
                              <Badge variant="neutral">
                                {formatEntityLabel(item.entityType)}
                              </Badge>
                            </div>
                            <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                              {item.message}
                            </p>
                            <p
                              className="text-muted-foreground/80 mt-1.5 text-xs tabular-nums"
                              title={format(new Date(item.createdAt), 'PPpp')}
                            >
                              {formatDistanceToNow(new Date(item.createdAt), {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2.5 text-xs"
                            onClick={() => handleOpenNotification(item)}
                          >
                            <ExternalLink className="size-3.5" />
                            Open
                          </Button>
                          {!item.isRead ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 px-2.5 text-xs"
                              disabled={markReadMutation.isPending}
                              onClick={() => markReadMutation.mutate(item.id)}
                            >
                              <Check className="size-3.5" />
                              Mark read
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-error"
                            disabled={deleteMutation.isPending}
                            onClick={() => deleteMutation.mutate(item.id)}
                            aria-label={`Delete notification ${item.title}`}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            </section>
          ))}

          {items.length >= limit && limit < 100 ? (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={notificationsQuery.isFetching}
                onClick={() => setLimit((prev) => Math.min(prev + 25, 100))}
              >
                {notificationsQuery.isFetching ? 'Loading...' : 'Load more'}
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </PageContainer>
  )
}
