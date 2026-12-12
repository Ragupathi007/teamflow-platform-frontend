import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { format } from 'date-fns'
import {
  KanbanSquare,
  ListTodo,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { UserAvatar } from '@/components/common/user-avatar'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { toApiError } from '@/lib/api-error'
import {
  IssuePriorityBadge,
  IssueStatusBadge,
  IssueTypeBadge,
} from '../components/issues/issue-badges'
import { IssueCreateDialog } from '../components/issues/issue-create-dialog'
import { IssueDetailDialog } from '../components/issues/issue-detail-dialog'
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  ISSUE_TYPES,
} from '../issues.constants'
import { useAllIssues } from '../issues.hooks'
import type {
  GlobalIssue,
  IssueFilters,
  IssuePriority,
  IssueSortBy,
  IssueStatus,
  IssueType,
  SortOrder,
} from '../issues.types'
import { formatIssueLabel } from '../issues.utils'
import { useProjectMembers } from '../project-members.hooks'
import { useAllProjects } from '../projects.hooks'

const DEFAULT_FILTERS: IssueFilters = {
  workspaceId: 'all',
  projectId: 'all',
  status: 'all',
  type: 'all',
  priority: 'all',
  sortBy: 'updatedAt',
  sortOrder: 'desc',
}

export function IssuesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: currentUser } = useCurrentUser()
  const workspacesQuery = useWorkspaces()
  const projectsQuery = useAllProjects({ limit: 100, offset: 0 })

  const workspaces = workspacesQuery.data ?? []
  const projects = useMemo(
    () => projectsQuery.data ?? [],
    [projectsQuery.data],
  )

  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS)
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(0)
  const pageSize = 25

  const [createOpen, setCreateOpen] = useState(false)
  const [selectedIssue, setSelectedIssue] = useState<{
    id: string
    projectId: string
    projectKey: string
    workspaceId: string
  } | null>(null)

  const urlIssueId = searchParams.get('issueId')

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput), 250)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const filteredProjects = useMemo(() => {
    if (!filters.workspaceId || filters.workspaceId === 'all') return projects
    return projects.filter((p) => p.workspaceId === filters.workspaceId)
  }, [projects, filters.workspaceId])

  const queryFilters = useMemo(
    () => ({
      ...filters,
      search: debouncedSearch || undefined,
      limit: pageSize,
      offset: page * pageSize,
    }),
    [filters, debouncedSearch, page],
  )

  const issuesQuery = useAllIssues(queryFilters)
  const issues = useMemo(() => issuesQuery.data ?? [], [issuesQuery.data])

  // Resolve target issue if navigated via ?issueId=
  const activeIssueId = selectedIssue?.id ?? urlIssueId ?? null
  const activeProjectId =
    selectedIssue?.projectId ??
    issues.find((i) => i.id === activeIssueId)?.projectId ??
    (filters.projectId !== 'all' ? filters.projectId : undefined) ??
    projects[0]?.id ??
    ''
  const activeProject = projects.find((p) => p.id === activeProjectId)
  const activeProjectKey =
    selectedIssue?.projectKey ??
    issues.find((i) => i.id === activeIssueId)?.projectKey ??
    activeProject?.key ??
    'ISS'

  const createProjectId =
    filters.projectId && filters.projectId !== 'all'
      ? filters.projectId
      : filteredProjects[0]?.id ?? ''

  const detailMembersQuery = useProjectMembers(activeProjectId || undefined)
  const createMembersQuery = useProjectMembers(createProjectId || undefined)

  const activeWorkspaceRole = workspaces.find(
    (w) => w.id === (selectedIssue?.workspaceId ?? activeProject?.workspaceId),
  )?.role
  const detailMembers = detailMembersQuery.data ?? []
  const myProjectRole = detailMembers.find(
    (m) => m.userId === currentUser?.id,
  )?.role

  const canManage =
    activeWorkspaceRole === 'owner' ||
    activeWorkspaceRole === 'admin' ||
    ['lead', 'admin', 'member'].includes(myProjectRole ?? '')
  const canDelete =
    activeWorkspaceRole === 'owner' ||
    activeWorkspaceRole === 'admin' ||
    ['lead', 'admin'].includes(myProjectRole ?? '')

  const hasFilters =
    Boolean(searchInput.trim()) ||
    filters.workspaceId !== 'all' ||
    filters.projectId !== 'all' ||
    filters.status !== 'all' ||
    filters.type !== 'all' ||
    filters.priority !== 'all' ||
    filters.sortBy !== 'updatedAt' ||
    filters.sortOrder !== 'desc'

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setSearchInput('')
    setDebouncedSearch('')
    setPage(0)
  }

  const updateFilter = (patch: Partial<IssueFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
    setPage(0)
  }

  const handleSelectIssue = (issue: GlobalIssue) => {
    setSelectedIssue({
      id: issue.id,
      projectId: issue.projectId,
      projectKey: issue.projectKey,
      workspaceId: issue.workspaceId,
    })
  }

  const handleCloseDetail = (open: boolean) => {
    if (!open) {
      setSelectedIssue(null)
      if (urlIssueId) {
        searchParams.delete('issueId')
        setSearchParams(searchParams, { replace: true })
      }
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Work items"
        title="Issues"
        description="Search, filter, and manage issues across all of your projects."
        actions={
          createProjectId ? (
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus />
              Create issue
            </Button>
          ) : null
        }
      />

      {/* Unified Filter Bar */}
      <div className="border-border bg-surface mb-6 flex flex-col gap-3 rounded-lg border p-3.5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search
              className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value)
                setPage(0)
              }}
              placeholder="Search issue title or description..."
              className="pr-8 pl-9"
              aria-label="Search issues"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('')
                  setPage(0)
                }}
                aria-label="Clear search"
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <Select
            value={filters.workspaceId ?? 'all'}
            onValueChange={(v) =>
              updateFilter({ workspaceId: v, projectId: 'all' })
            }
          >
            <SelectTrigger className="w-[170px] text-xs" aria-label="Workspace">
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
            value={filters.projectId ?? 'all'}
            onValueChange={(v) => updateFilter({ projectId: v })}
          >
            <SelectTrigger className="w-[175px] text-xs" aria-label="Project">
              <SelectValue placeholder="All projects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All projects</SelectItem>
              {filteredProjects.map((proj) => (
                <SelectItem key={proj.id} value={proj.id}>
                  {proj.key} · {proj.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.status ?? 'all'}
            onValueChange={(v) =>
              updateFilter({ status: v as IssueStatus | 'all' })
            }
          >
            <SelectTrigger className="w-[135px] text-xs" aria-label="Status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {ISSUE_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {formatIssueLabel(s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.priority ?? 'all'}
            onValueChange={(v) =>
              updateFilter({ priority: v as IssuePriority | 'all' })
            }
          >
            <SelectTrigger className="w-[135px] text-xs" aria-label="Priority">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              {ISSUE_PRIORITIES.map((p) => (
                <SelectItem key={p} value={p}>
                  {formatIssueLabel(p)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.type ?? 'all'}
            onValueChange={(v) =>
              updateFilter({ type: v as IssueType | 'all' })
            }
          >
            <SelectTrigger className="w-[125px] text-xs" aria-label="Type">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {ISSUE_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {formatIssueLabel(t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.sortBy ?? 'updatedAt'}
            onValueChange={(v) => updateFilter({ sortBy: v as IssueSortBy })}
          >
            <SelectTrigger className="w-[140px] text-xs" aria-label="Sort by">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updatedAt">Updated date</SelectItem>
              <SelectItem value="createdAt">Created date</SelectItem>
              <SelectItem value="priority">Priority</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.sortOrder ?? 'desc'}
            onValueChange={(v) => updateFilter({ sortOrder: v as SortOrder })}
          >
            <SelectTrigger className="w-[130px] text-xs" aria-label="Order">
              <SelectValue placeholder="Order" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Descending</SelectItem>
              <SelectItem value="asc">Ascending</SelectItem>
            </SelectContent>
          </Select>

          {hasFilters ? (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw />
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {issuesQuery.isLoading ? (
        <LoadingState label="Loading issues..." />
      ) : issuesQuery.isError ? (
        <ErrorState
          message={toApiError(issuesQuery.error).message}
          onRetry={() => void issuesQuery.refetch()}
        />
      ) : issues.length === 0 ? (
        <EmptyState
          icon={hasFilters ? Search : ListTodo}
          title={hasFilters ? 'No matching issues' : 'No issues yet'}
          description={
            hasFilters
              ? 'Adjust or reset your filters to view matching issues.'
              : projects.length === 0
                ? 'Create a project first to start tracking issues.'
                : 'Create your first issue to start tracking work.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                <RotateCcw />
                Reset filters
              </Button>
            ) : createProjectId ? (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus />
                Create issue
              </Button>
            ) : (
              <Button asChild size="sm">
                <Link to="/projects">Go to Projects</Link>
              </Button>
            )
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden py-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-surface-subtle">
                  <TableHead className="w-28">Key</TableHead>
                  <TableHead className="min-w-[240px]">Title</TableHead>
                  <TableHead className="hidden md:table-cell">Project</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead className="hidden sm:table-cell">Assignee</TableHead>
                  <TableHead className="hidden xl:table-cell">Updated</TableHead>
                  <TableHead className="w-24 text-right">Board</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {issues.map((issue) => (
                  <TableRow
                    key={issue.id}
                    tabIndex={0}
                    className="cursor-pointer"
                    onClick={() => handleSelectIssue(issue)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleSelectIssue(issue)
                      }
                    }}
                  >
                    <TableCell className="text-muted-foreground font-mono text-xs font-medium">
                      {issue.projectKey}-{issue.issueNumber}
                    </TableCell>
                    <TableCell className="text-foreground max-w-[320px] truncate font-medium">
                      {issue.title}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="neutral" className="max-w-36 truncate">
                        {issue.projectName}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <IssueTypeBadge type={issue.type} />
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
                          <span className="truncate text-xs">
                            {issue.assigneeName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs">
                          Unassigned
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground hidden text-xs tabular-nums xl:table-cell">
                      {format(new Date(issue.updatedAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell
                      className="text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs"
                      >
                        <Link
                          to={`/workspaces/${issue.workspaceId}/projects/${issue.projectId}/issues`}
                        >
                          <KanbanSquare className="size-3.5" />
                          Board
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-muted-foreground text-sm tabular-nums">
              Page {page + 1}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0 || issuesQuery.isFetching}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={issues.length < pageSize || issuesQuery.isFetching}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {createProjectId ? (
        <IssueCreateDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          projectId={createProjectId}
          members={createMembersQuery.data ?? []}
        />
      ) : null}

      <IssueDetailDialog
        open={Boolean(activeIssueId)}
        onOpenChange={handleCloseDetail}
        issueId={activeIssueId}
        projectId={activeProjectId}
        projectKey={activeProjectKey}
        members={detailMembers}
        canManage={canManage}
        canDelete={canDelete}
      />
    </PageContainer>
  )
}
