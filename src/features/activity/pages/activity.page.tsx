import { useMemo, useState } from 'react'
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns'
import {
  Activity,
  Building2,
  FolderKanban,
  KanbanSquare,
  MessageSquare,
  RotateCcw,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/common/empty-state'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { UserAvatar } from '@/components/common/user-avatar'
import { ErrorState } from '@/components/feedback/error-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { toApiError } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useActivityLogs } from '../activity.hooks'
import type { ActivityLogItem } from '../activity.types'

const ACTION_LABELS: Record<string, string> = {
  WORKSPACE_CREATED: 'created workspace',
  WORKSPACE_UPDATED: 'updated workspace',
  WORKSPACE_MEMBER_ADDED: 'added a workspace member',
  WORKSPACE_ROLE_CHANGED: 'updated a workspace member role',
  WORKSPACE_MEMBER_REMOVED: 'removed a workspace member',
  PROJECT_CREATED: 'created project',
  PROJECT_UPDATED: 'updated project',
  PROJECT_MEMBER_ADDED: 'added a project member',
  PROJECT_ROLE_CHANGED: 'updated a project member role',
  PROJECT_MEMBER_REMOVED: 'removed a project member',
  ISSUE_CREATED: 'created issue',
  ISSUE_ASSIGNED: 'updated issue assignee',
  ISSUE_STATUS_CHANGED: 'changed issue status',
  ISSUE_PRIORITY_CHANGED: 'changed issue priority',
  ISSUE_UPDATED: 'updated issue details',
  COMMENT_ADDED: 'commented on issue',
}

function getEntityVisual(entityType: string) {
  switch (entityType) {
    case 'workspace':
      return { icon: Building2, badgeClass: 'bg-primary/10 text-primary' }
    case 'project':
      return { icon: FolderKanban, badgeClass: 'bg-secondary/10 text-secondary' }
    case 'issue':
      return { icon: KanbanSquare, badgeClass: 'bg-warning/12 text-warning' }
    case 'comment':
      return { icon: MessageSquare, badgeClass: 'bg-success/12 text-success' }
    default:
      return { icon: Users, badgeClass: 'bg-primary/10 text-primary' }
  }
}

function formatMetadataSummary(item: ActivityLogItem): string | null {
  const m = item.metadata ?? {}
  if (typeof m.issueKey === 'string' && typeof m.title === 'string') {
    return `${m.issueKey} · ${m.title}`
  }
  if (typeof m.issueKey === 'string' && typeof m.issueTitle === 'string') {
    return `${m.issueKey} · ${m.issueTitle}`
  }
  if (typeof m.memberName === 'string' && typeof m.toRole === 'string') {
    return `${m.memberName} (${String(m.fromRole ?? '')} → ${m.toRole})`
  }
  if (typeof m.memberName === 'string' && typeof m.role === 'string') {
    return `${m.memberName} as ${m.role}`
  }
  if (typeof m.memberName === 'string') {
    return m.memberName
  }
  if (typeof m.name === 'string' && typeof m.key === 'string') {
    return `${m.name} (${m.key})`
  }
  if (typeof m.name === 'string') {
    return m.name
  }
  return null
}

function groupByDay(items: ActivityLogItem[]) {
  const groups: { label: string; items: ActivityLogItem[] }[] = [
    { label: 'Today', items: [] },
    { label: 'Yesterday', items: [] },
    { label: 'Earlier', items: [] },
  ]
  for (const item of items) {
    const date = new Date(item.createdAt)
    if (isToday(date)) groups[0].items.push(item)
    else if (isYesterday(date)) groups[1].items.push(item)
    else groups[2].items.push(item)
  }
  return groups.filter((g) => g.items.length > 0)
}

export function ActivityPage() {
  const workspacesQuery = useWorkspaces()
  const workspaces = workspacesQuery.data ?? []

  const [workspaceId, setWorkspaceId] = useState<string>('all')
  const [entityType, setEntityType] = useState<string>('all')
  const [limit, setLimit] = useState(30)

  const params = useMemo(
    () => ({
      workspaceId: workspaceId === 'all' ? undefined : workspaceId,
      entityType: entityType === 'all' ? undefined : entityType,
      limit,
      offset: 0,
    }),
    [workspaceId, entityType, limit],
  )

  const activityQuery = useActivityLogs(params)
  const items = useMemo(
    () => activityQuery.data ?? [],
    [activityQuery.data],
  )
  const grouped = useMemo(() => groupByDay(items), [items])

  const hasFilters = workspaceId !== 'all' || entityType !== 'all'

  const resetFilters = () => {
    setWorkspaceId('all')
    setEntityType('all')
    setLimit(30)
  }

  return (
    <PageContainer size="default">
      <PageHeader
        eyebrow="Audit stream"
        title="Activity"
        description="Chronological log of workspace, project, member, issue, and comment events."
      />

      <div className="border-border bg-surface mb-6 flex flex-wrap items-center gap-2.5 rounded-lg border p-3.5 shadow-[var(--shadow-card)]">
        <Select
          value={workspaceId}
          onValueChange={(v) => {
            setWorkspaceId(v)
            setLimit(30)
          }}
        >
          <SelectTrigger className="w-[200px]" aria-label="Filter by workspace">
            <SelectValue placeholder="All workspaces" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All workspaces</SelectItem>
            {workspaces.map((ws) => (
              <SelectItem key={ws.id} value={ws.id}>
                {ws.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={entityType}
          onValueChange={(v) => {
            setEntityType(v)
            setLimit(30)
          }}
        >
          <SelectTrigger className="w-[175px]" aria-label="Filter by entity">
            <SelectValue placeholder="All events" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All event types</SelectItem>
            <SelectItem value="workspace">Workspaces</SelectItem>
            <SelectItem value="project">Projects</SelectItem>
            <SelectItem value="issue">Issues</SelectItem>
            <SelectItem value="comment">Comments</SelectItem>
            <SelectItem value="workspace_member">Workspace members</SelectItem>
            <SelectItem value="project_member">Project members</SelectItem>
          </SelectContent>
        </Select>

        {hasFilters ? (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw />
            Reset
          </Button>
        ) : null}
      </div>

      {activityQuery.isLoading ? (
        <Card className="py-0">
          <CardContent className="divide-border divide-y p-0">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3.5 p-5">
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-64" />
                  <Skeleton className="h-3.5 w-44" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : activityQuery.isError ? (
        <ErrorState
          message={toApiError(activityQuery.error).message}
          onRetry={() => void activityQuery.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Activity}
          title={hasFilters ? 'No matching activity' : 'No activity recorded yet'}
          description={
            hasFilters
              ? 'Try selecting a different workspace or event type.'
              : 'Actions performed in your workspaces, projects, and issues will appear here.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                <RotateCcw />
                Clear filters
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

              <Card className="py-0">
                <CardContent className="p-5">
                  <div className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[17px] before:w-px before:bg-[#E2E5E0]">
                    {group.items.map((item) => {
                      const { icon: EntityIcon, badgeClass } = getEntityVisual(
                        item.entityType,
                      )
                      const actionText =
                        ACTION_LABELS[item.action] ??
                        item.action.replace(/_/g, ' ').toLowerCase()
                      const detailSummary = formatMetadataSummary(item)

                      return (
                        <div
                          key={item.id}
                          className="relative flex items-start gap-4 pl-0.5"
                        >
                          <div
                            className={cn(
                              'ring-surface relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ring-4',
                              badgeClass,
                            )}
                          >
                            <EntityIcon className="size-3.5" aria-hidden="true" />
                          </div>

                          <div className="min-w-0 flex-1 pt-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <UserAvatar name={item.actorName} size="xs" />
                              <span className="text-foreground text-sm font-semibold">
                                {item.actorName}
                              </span>
                              <span className="text-muted-foreground text-sm">
                                {actionText}
                              </span>
                            </div>

                            {detailSummary ? (
                              <p className="text-foreground/90 mt-1 text-xs font-medium">
                                {detailSummary}
                              </p>
                            ) : null}

                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              {item.workspaceId && item.workspaceName ? (
                                <Link to={`/workspaces/${item.workspaceId}`}>
                                  <Badge
                                    variant="neutral"
                                    className="hover:border-primary/30 transition-colors"
                                  >
                                    {item.workspaceName}
                                  </Badge>
                                </Link>
                              ) : null}
                              {item.projectId &&
                              item.workspaceId &&
                              item.projectName ? (
                                <Link
                                  to={`/workspaces/${item.workspaceId}/projects/${item.projectId}`}
                                >
                                  <Badge
                                    variant="outline"
                                    className="hover:border-primary/30 transition-colors"
                                  >
                                    {item.projectKey ? `${item.projectKey} · ` : ''}
                                    {item.projectName}
                                  </Badge>
                                </Link>
                              ) : null}
                              <span
                                className="text-muted-foreground text-[11px] tabular-nums"
                                title={format(new Date(item.createdAt), 'PPpp')}
                              >
                                {formatDistanceToNow(new Date(item.createdAt), {
                                  addSuffix: true,
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </section>
          ))}

          {items.length >= limit && limit < 100 ? (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={activityQuery.isFetching}
                onClick={() => setLimit((prev) => Math.min(prev + 30, 100))}
              >
                {activityQuery.isFetching ? 'Loading...' : 'Load more'}
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </PageContainer>
  )
}
