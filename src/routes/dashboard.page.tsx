import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import {
  Activity,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  Clock3,
  FolderKanban,
  KanbanSquare,
  ListTodo,
  Plus,
  Sparkles,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '@/components/common/empty-state'
import { StaggerContainer, StaggerItem } from '@/components/common/motion'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { UserAvatar } from '@/components/common/user-avatar'
import { ErrorState } from '@/components/feedback/error-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { useDashboardSummary } from '@/features/dashboard/dashboard.hooks'
import {
  getNotificationVisual,
  resolveNotificationTarget,
} from '@/features/notifications/notification-utils'
import {
  IssuePriorityBadge,
  IssueStatusBadge,
} from '@/features/projects/components/issues/issue-badges'
import { ProjectFormDialog } from '@/features/projects/components/project-form-dialog'
import { formatIssueLabel } from '@/features/projects/issues.utils'
import { WorkspaceFormDialog } from '@/features/workspaces/components/workspace-form-dialog'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { toApiError } from '@/lib/api-error'
import { cn } from '@/lib/utils'

const STATUS_COLORS: Record<string, string> = {
  backlog: '#737B85',
  todo: '#4F6BFF',
  in_progress: '#D99A24',
  in_review: '#8B5CF6',
  done: '#16A36A',
}

const PRIORITY_COLORS: Record<string, string> = {
  lowest: '#737B85',
  low: '#4F6BFF',
  medium: '#8B5CF6',
  high: '#D99A24',
  highest: '#DC5555',
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="border-border bg-surface rounded-lg border p-5 shadow-[var(--shadow-card)]"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-16" />
            <Skeleton className="mt-3 h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-lg" />
        <Skeleton className="h-80 rounded-lg" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,1fr)]">
        <Skeleton className="h-80 rounded-lg" />
        <Skeleton className="h-80 rounded-lg" />
      </div>
    </div>
  )
}

function formatActivityText(action: string, entityType: string) {
  return action.replace(/_/g, ' ').toLowerCase() || `${entityType} updated`
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const workspacesQuery = useWorkspaces()
  const dashboardQuery = useDashboardSummary()

  const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false)
  const [createProjectOpen, setCreateProjectOpen] = useState(false)

  const workspaces = useMemo(
    () => workspacesQuery.data ?? [],
    [workspacesQuery.data],
  )
  const manageableWorkspace = useMemo(
    () =>
      workspaces.find((w) => w.role === 'owner' || w.role === 'admin') ?? null,
    [workspaces],
  )
  const firstName = user?.name?.split(' ')[0] ?? 'there'

  const summary = dashboardQuery.data

  const statusChartData = useMemo(
    () =>
      (summary?.statusDistribution ?? []).map((item) => ({
        name: formatIssueLabel(item.status),
        status: item.status,
        count: item.count,
        color: STATUS_COLORS[item.status] ?? '#4F6BFF',
      })),
    [summary],
  )

  const priorityChartData = useMemo(
    () =>
      (summary?.priorityDistribution ?? []).map((item) => ({
        name: formatIssueLabel(item.priority),
        priority: item.priority,
        count: item.count,
        color: PRIORITY_COLORS[item.priority] ?? '#4F6BFF',
      })),
    [summary],
  )

  const kpiCards = summary
    ? [
        {
          label: 'Total Workspaces',
          value: summary.counts.totalWorkspaces,
          subtext: 'Active team spaces',
          icon: Building2,
          accentClass: 'bg-primary/10 text-primary',
          to: '/workspaces',
        },
        {
          label: 'Total Projects',
          value: summary.counts.totalProjects,
          subtext: 'Across your workspaces',
          icon: FolderKanban,
          accentClass: 'bg-secondary/10 text-secondary',
          to: '/projects',
        },
        {
          label: 'Open Issues',
          value: summary.counts.openIssues,
          subtext: 'Backlog & To Do',
          icon: ListTodo,
          accentClass: 'bg-primary/10 text-primary',
          to: '/issues',
        },
        {
          label: 'In Progress',
          value: summary.counts.inProgressIssues,
          subtext: 'Active & in review',
          icon: Clock3,
          accentClass: 'bg-warning/12 text-warning',
          to: '/issues',
        },
        {
          label: 'Completed',
          value: summary.counts.completedIssues,
          subtext: `${summary.counts.totalIssues > 0 ? Math.round((summary.counts.completedIssues / summary.counts.totalIssues) * 100) : 0}% completion rate`,
          icon: CheckCircle2,
          accentClass: 'bg-success/12 text-success',
          to: '/issues',
        },
      ]
    : []

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${firstName}`}
        description="Real-time visibility across your workspaces, projects, and issue delivery."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCreateWorkspaceOpen(true)}
            >
              <Plus />
              New workspace
            </Button>
            {manageableWorkspace ? (
              <Button size="sm" onClick={() => setCreateProjectOpen(true)}>
                <Plus />
                New project
              </Button>
            ) : workspaces[0] ? (
              <Button asChild size="sm">
                <Link to={`/workspaces/${workspaces[0].id}`}>
                  Open {workspaces[0].name}
                  <ArrowRight />
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      {dashboardQuery.isLoading ? (
        <DashboardSkeleton />
      ) : dashboardQuery.isError ? (
        <ErrorState
          message={toApiError(dashboardQuery.error).message}
          onRetry={() => void dashboardQuery.refetch()}
        />
      ) : !summary ? null : (
        <div className="space-y-6">
          {/* KPI Summary Cards */}
          <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {kpiCards.map((card) => {
              const Icon = card.icon
              return (
                <StaggerItem key={card.label}>
                  <Link to={card.to} className="group block h-full">
                    <Card className="hover:border-primary/30 h-full gap-3 py-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]">
                      <CardContent className="flex flex-col justify-between gap-3 px-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground text-xs font-medium">
                            {card.label}
                          </span>
                          <div
                            className={cn(
                              'flex size-8 items-center justify-center rounded-sm',
                              card.accentClass,
                            )}
                          >
                            <Icon className="size-4" aria-hidden="true" />
                          </div>
                        </div>
                        <div>
                          <div className="text-foreground text-2xl font-semibold tracking-tight tabular-nums">
                            {card.value}
                          </div>
                          <p className="text-muted-foreground mt-1 text-[11px]">
                            {card.subtext}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </StaggerItem>
              )
            })}
          </StaggerContainer>

          {/* Charts Row */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Issue Status Distribution */}
            <Card className="py-0">
              <CardHeader className="border-b py-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">
                      Issue status distribution
                    </CardTitle>
                    <CardDescription>
                      Live breakdown across workflow stages
                    </CardDescription>
                  </div>
                  <Badge variant="neutral" className="tabular-nums">
                    {summary.counts.totalIssues} total
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-5">
                {summary.counts.totalIssues === 0 ? (
                  <EmptyState
                    icon={KanbanSquare}
                    title="No issues tracked yet"
                    description="Create a project and add issues to see status distribution."
                    className="border-none py-8 shadow-none"
                  />
                ) : (
                  <div className="grid items-center gap-6 sm:grid-cols-[210px_minmax(0,1fr)]">
                    <div className="h-52 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statusChartData}
                            dataKey="count"
                            nameKey="name"
                            innerRadius={56}
                            outerRadius={82}
                            paddingAngle={3}
                            strokeWidth={0}
                          >
                            {statusChartData.map((entry) => (
                              <Cell key={entry.status} fill={entry.color} />
                            ))}
                          </Pie>
                          <RechartsTooltip
                            contentStyle={{
                              backgroundColor: '#FFFFFF',
                              borderColor: '#E2E5E0',
                              borderRadius: '10px',
                              fontSize: '12px',
                              color: '#020119',
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2.5">
                      {statusChartData.map((item) => {
                        const pct =
                          summary.counts.totalIssues > 0
                            ? Math.round(
                                (item.count / summary.counts.totalIssues) * 100,
                              )
                            : 0
                        return (
                          <div
                            key={item.status}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className="size-2.5 rounded-full"
                                style={{ backgroundColor: item.color }}
                              />
                              <span className="text-foreground font-medium">
                                {item.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 tabular-nums">
                              <span className="text-foreground font-semibold">
                                {item.count}
                              </span>
                              <span className="text-muted-foreground w-9 text-right text-xs">
                                {pct}%
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Priority Distribution */}
            <Card className="py-0">
              <CardHeader className="border-b py-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">
                      Priority distribution
                    </CardTitle>
                    <CardDescription>
                      Workload urgency across active projects
                    </CardDescription>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link to="/issues">
                      Explore issues
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-5">
                {summary.counts.totalIssues === 0 ? (
                  <EmptyState
                    icon={Sparkles}
                    title="No priority metrics yet"
                    description="Priority charts populate automatically once issues exist."
                    className="border-none py-8 shadow-none"
                  />
                ) : (
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={priorityChartData}
                        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#E2E5E0"
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: '#737B85', fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: '#737B85', fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <RechartsTooltip
                          cursor={{ fill: 'rgba(79, 107, 255, 0.06)' }}
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#E2E5E0',
                            borderRadius: '10px',
                            fontSize: '12px',
                            color: '#020119',
                          }}
                        />
                        <Bar dataKey="count" radius={[8, 8, 2, 2]} maxBarSize={42}>
                          {priorityChartData.map((entry) => (
                            <Cell key={entry.priority} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Project Progress + Right Rail (Notifications & Activity) */}
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,1fr)]">
            {/* Project Progress */}
            <Card className="py-0">
              <CardHeader className="border-b py-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">Project progress</CardTitle>
                    <CardDescription>
                      Completion status across your active projects
                    </CardDescription>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link to="/projects">
                      View all
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-5">
                {summary.projectProgress.length === 0 ? (
                  <EmptyState
                    icon={FolderKanban}
                    title="No projects yet"
                    description={
                      workspaces.length === 0
                        ? 'Create a workspace first to organize projects and boards.'
                        : 'Create your first project to track completion and velocity.'
                    }
                    action={
                      workspaces.length === 0 ? (
                        <Button
                          size="sm"
                          onClick={() => setCreateWorkspaceOpen(true)}
                        >
                          <Plus />
                          Create workspace
                        </Button>
                      ) : manageableWorkspace ? (
                        <Button
                          size="sm"
                          onClick={() => setCreateProjectOpen(true)}
                        >
                          <Plus />
                          Create project
                        </Button>
                      ) : undefined
                    }
                    className="border-none py-8 shadow-none"
                  />
                ) : (
                  <div className="space-y-4">
                    {summary.projectProgress.map((proj) => (
                      <div
                        key={proj.id}
                        className="border-border bg-surface-subtle/50 hover:border-primary/25 rounded-md border p-4 transition-colors"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Badge
                              variant="outline"
                              className="font-mono text-[11px]"
                            >
                              {proj.key}
                            </Badge>
                            <Link
                              to={`/workspaces/${proj.workspaceId}/projects/${proj.id}`}
                              className="text-foreground truncate text-sm font-semibold hover:underline"
                            >
                              {proj.name}
                            </Link>
                            <span className="text-muted-foreground hidden text-xs sm:inline">
                              · {proj.workspaceName}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-foreground text-xs font-semibold tabular-nums">
                              {proj.progressPercent}%
                            </span>
                            <Button asChild variant="outline" size="sm" className="h-7 px-2.5 text-xs">
                              <Link
                                to={`/workspaces/${proj.workspaceId}/projects/${proj.id}/issues`}
                              >
                                <KanbanSquare className="size-3.5" />
                                Board
                              </Link>
                            </Button>
                          </div>
                        </div>
                        <Progress value={proj.progressPercent} className="mt-3 h-2" />
                        <div className="text-muted-foreground mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                          <span>
                            {proj.completedIssues} of {proj.totalIssues} issues done
                          </span>
                          <span>
                            {proj.inProgressIssues} in progress · {proj.openIssues} open
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Right Rail: Recent Notifications + Recent Activity */}
            <div className="space-y-6">
              {/* Recent Notifications */}
              <Card className="py-0">
                <CardHeader className="border-b py-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">
                        Recent notifications
                      </CardTitle>
                      {summary.unreadNotificationCount > 0 ? (
                        <Badge variant="default" className="tabular-nums">
                          {summary.unreadNotificationCount} unread
                        </Badge>
                      ) : null}
                    </div>
                    <Button asChild variant="ghost" size="sm">
                      <Link to="/notifications">View all</Link>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-3">
                  {summary.recentNotifications.length === 0 ? (
                    <div className="px-4 py-7 text-center">
                      <Bell className="text-muted-foreground mx-auto mb-2 size-5" />
                      <p className="text-foreground text-xs font-medium">
                        No recent notifications
                      </p>
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        Updates from teammates will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-border divide-y">
                      {summary.recentNotifications.map((item) => {
                        const { icon: Icon, bgClass } = getNotificationVisual(
                          item.type,
                        )
                        return (
                          <Link
                            key={item.id}
                            to={resolveNotificationTarget({
                              ...item,
                              userId: user?.id ?? '',
                              type: item.type as never,
                            })}
                            className="hover:bg-surface-subtle flex items-start gap-3 rounded-sm px-2.5 py-2.5 transition-colors"
                          >
                            <div
                              className={cn(
                                'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full',
                                bgClass,
                              )}
                            >
                              <Icon className="size-3.5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-foreground truncate text-xs font-semibold">
                                  {item.title}
                                </p>
                                {!item.isRead ? (
                                  <span className="bg-primary size-2 shrink-0 rounded-full" />
                                ) : null}
                              </div>
                              <p className="text-muted-foreground mt-0.5 line-clamp-1 text-xs">
                                {item.message}
                              </p>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="py-0">
                <CardHeader className="border-b py-4">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">Recent activity</CardTitle>
                    <Button asChild variant="ghost" size="sm">
                      <Link to="/activity">Timeline</Link>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-3">
                  {summary.recentActivities.length === 0 ? (
                    <div className="px-4 py-7 text-center">
                      <Activity className="text-muted-foreground mx-auto mb-2 size-5" />
                      <p className="text-foreground text-xs font-medium">
                        No activity recorded yet
                      </p>
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        Actions across workspaces and issues will show here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {summary.recentActivities.map((act) => (
                        <div
                          key={act.id}
                          className="flex items-start gap-3 rounded-sm px-2.5 py-2"
                        >
                          <UserAvatar name={act.actorName} size="xs" className="mt-0.5" />
                          <div className="min-w-0 flex-1">
                            <p className="text-foreground text-xs leading-relaxed">
                              <span className="font-semibold">
                                {act.actorName}
                              </span>{' '}
                              <span className="text-muted-foreground">
                                {formatActivityText(act.action, act.entityType)}
                              </span>
                            </p>
                            <p className="text-muted-foreground mt-0.5 text-[11px] tabular-nums">
                              {act.projectName ?? act.workspaceName ?? 'Workspace'} ·{' '}
                              {formatDistanceToNow(new Date(act.createdAt), {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Recent Issues Table */}
          <Card className="overflow-hidden py-0">
            <CardHeader className="border-b py-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">Recent issues</CardTitle>
                  <CardDescription>
                    Latest updated issues across your projects
                  </CardDescription>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/issues">
                    All issues
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            {summary.recentIssues.length === 0 ? (
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground text-sm">
                  No issues have been created across your workspaces yet.
                </p>
              </CardContent>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-surface-subtle">
                    <TableHead>Key</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden md:table-cell">Project</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="hidden sm:table-cell">Assignee</TableHead>
                    <TableHead className="hidden lg:table-cell">Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.recentIssues.map((issue) => (
                    <TableRow
                      key={issue.id}
                      className="cursor-pointer"
                      onClick={() =>
                        navigate(
                          `/workspaces/${issue.workspaceId}/projects/${issue.projectId}/issues`,
                        )
                      }
                    >
                      <TableCell className="text-muted-foreground font-mono text-xs font-medium">
                        {issue.projectKey}-{issue.issueNumber}
                      </TableCell>
                      <TableCell className="text-foreground max-w-[280px] truncate font-medium">
                        {issue.title}
                      </TableCell>
                      <TableCell className="text-muted-foreground hidden text-xs md:table-cell">
                        {issue.projectName}
                      </TableCell>
                      <TableCell>
                        <IssueStatusBadge status={issue.status} />
                      </TableCell>
                      <TableCell>
                        <IssuePriorityBadge priority={issue.priority} />
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {issue.assigneeName ? (
                          <div className="flex items-center gap-2">
                            <UserAvatar name={issue.assigneeName} size="xs" />
                            <span className="text-xs">{issue.assigneeName}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            Unassigned
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground hidden text-xs tabular-nums lg:table-cell">
                        {formatDistanceToNow(new Date(issue.updatedAt), {
                          addSuffix: true,
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </div>
      )}

      <WorkspaceFormDialog
        open={createWorkspaceOpen}
        onOpenChange={setCreateWorkspaceOpen}
        onSaved={(ws) => navigate(`/workspaces/${ws.id}`)}
      />

      {manageableWorkspace ? (
        <ProjectFormDialog
          open={createProjectOpen}
          onOpenChange={setCreateProjectOpen}
          workspaceId={manageableWorkspace.id}
        />
      ) : null}
    </PageContainer>
  )
}
