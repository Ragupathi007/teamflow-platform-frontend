import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { KanbanSquare, Plus, RotateCcw } from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { PageHeader } from '@/components/common/page-header'
import { ErrorState } from '@/components/feedback/error-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { toApiError } from '@/lib/api-error'
import { IssueCreateDialog } from '../components/issues/issue-create-dialog'
import { IssueDetailDialog } from '../components/issues/issue-detail-dialog'
import { IssuesFilterBar } from '../components/issues/issues-filter-bar'
import { KanbanBoard } from '../components/issues/kanban-board'
import type { BoardIssue } from '../components/issues/kanban-card'
import { ISSUE_STATUSES } from '../issues.constants'
import { useAllIssues } from '../issues.hooks'
import type { IssueFilters, IssueStatus } from '../issues.types'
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

function KanbanBoardSkeleton() {
  return (
    <div className="flex h-full gap-3.5 overflow-x-auto pb-2">
      {ISSUE_STATUSES.map((status) => (
        <div
          key={status}
          className="bg-surface-subtle/90 border-border flex h-full min-w-[272px] flex-1 flex-col rounded-lg border p-3.5"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-7 rounded-full" />
          </div>
          <div className="mt-4 space-y-2.5">
            <Skeleton className="h-28 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function IssuesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: currentUser } = useCurrentUser()
  const workspacesQuery = useWorkspaces()
  const projectsQuery = useAllProjects({ limit: 100, offset: 0 })

  const workspaces = useMemo(
    () => workspacesQuery.data ?? [],
    [workspacesQuery.data],
  )
  const projects = useMemo(
    () => projectsQuery.data ?? [],
    [projectsQuery.data],
  )

  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS)
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [createDefaultStatus, setCreateDefaultStatus] =
    useState<IssueStatus>('todo')
  const [selectedIssue, setSelectedIssue] = useState<{
    id: string
    projectId: string
    projectKey: string
    projectName?: string
    workspaceId: string
  } | null>(null)

  const urlIssueId = searchParams.get('issueId')

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput), 220)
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
      limit: 100,
      offset: 0,
    }),
    [filters, debouncedSearch],
  )

  const issuesQuery = useAllIssues(queryFilters)
  const issues = useMemo(() => issuesQuery.data ?? [], [issuesQuery.data])

  const statusStats = useMemo(() => {
    let inProgress = 0
    let done = 0
    for (const item of issues) {
      if (item.status === 'in_progress' || item.status === 'in_review') {
        inProgress += 1
      } else if (item.status === 'done') {
        done += 1
      }
    }
    return { total: issues.length, inProgress, done }
  }, [issues])

  const activeIssueId = selectedIssue?.id ?? urlIssueId ?? null
  const matchedUrlIssue = urlIssueId
    ? issues.find((i) => i.id === urlIssueId)
    : undefined
  const activeProjectId =
    selectedIssue?.projectId ??
    matchedUrlIssue?.projectId ??
    (filters.projectId !== 'all' ? filters.projectId : undefined) ??
    projects[0]?.id ??
    ''
  const activeProject = projects.find((p) => p.id === activeProjectId)
  const activeProjectKey =
    selectedIssue?.projectKey ??
    matchedUrlIssue?.projectKey ??
    activeProject?.key ??
    'ISS'
  const activeProjectName =
    selectedIssue?.projectName ??
    matchedUrlIssue?.projectName ??
    activeProject?.name

  const createProjectId =
    filters.projectId && filters.projectId !== 'all'
      ? filters.projectId
      : filteredProjects[0]?.id ?? ''

  const detailMembersQuery = useProjectMembers(activeProjectId || undefined)
  const createMembersQuery = useProjectMembers(createProjectId || undefined)

  const activeWorkspaceRole = workspaces.find(
    (w) =>
      w.id ===
      (selectedIssue?.workspaceId ??
        matchedUrlIssue?.workspaceId ??
        activeProject?.workspaceId),
  )?.role
  const detailMembers = detailMembersQuery.data ?? []
  const myProjectRole = detailMembers.find(
    (m) => m.userId === currentUser?.id,
  )?.role

  const canManageDetail =
    activeWorkspaceRole === 'owner' ||
    activeWorkspaceRole === 'admin' ||
    ['lead', 'admin', 'member'].includes(myProjectRole ?? '')
  const canDeleteDetail =
    activeWorkspaceRole === 'owner' ||
    activeWorkspaceRole === 'admin' ||
    ['lead', 'admin'].includes(myProjectRole ?? '')

  // On the cross-project board, allow drag interactions for members (backend enforces exact per-project RBAC and rolls back if restricted)
  const canDragOnBoard = Boolean(currentUser) && projects.length > 0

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
  }

  const openCreateWithStatus = (status: IssueStatus = 'todo') => {
    setCreateDefaultStatus(status)
    setCreateOpen(true)
  }

  const handleSelectBoardIssue = (issue: BoardIssue) => {
    const matched = issues.find((i) => i.id === issue.id)
    setSelectedIssue({
      id: issue.id,
      projectId: issue.projectId,
      projectKey: matched?.projectKey ?? issue.projectKey ?? 'ISS',
      projectName: matched?.projectName ?? issue.projectName,
      workspaceId: matched?.workspaceId ?? activeProject?.workspaceId ?? '',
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

  const visibleStatuses =
    filters.status && filters.status !== 'all'
      ? [filters.status]
      : ISSUE_STATUSES

  return (
    <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col overflow-hidden px-4 py-5 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Work items"
        title="Issues"
        description="Track, prioritize, and move work across workflow stages."
        meta={
          !issuesQuery.isLoading && !issuesQuery.isError ? (
            <>
              <Badge variant="neutral" className="tabular-nums">
                {statusStats.total} total
              </Badge>
              <Badge variant="warning" className="tabular-nums">
                {statusStats.inProgress} active
              </Badge>
              <Badge variant="success" className="tabular-nums">
                {statusStats.done} done
              </Badge>
            </>
          ) : undefined
        }
        actions={
          createProjectId ? (
            <Button size="sm" onClick={() => openCreateWithStatus('todo')}>
              <Plus />
              Create issue
            </Button>
          ) : null
        }
        className="mb-4 pb-4"
      />

      <IssuesFilterBar
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        filters={filters}
        onFiltersChange={setFilters}
        onResetFilters={resetFilters}
        workspaces={workspaces}
        projects={filteredProjects}
      />

      <div className="min-h-0 flex-1">
        {issuesQuery.isLoading ? (
          <KanbanBoardSkeleton />
        ) : issuesQuery.isError ? (
          <ErrorState
            message={toApiError(issuesQuery.error).message}
            onRetry={() => void issuesQuery.refetch()}
          />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={KanbanSquare}
            title="No projects available"
            description="Create a project first so you can organize and track issues on the board."
            action={
              <Button asChild size="sm">
                <Link to="/projects">Go to Projects</Link>
              </Button>
            }
          />
        ) : issues.length === 0 && hasFilters ? (
          <EmptyState
            icon={KanbanSquare}
            title="No matching issues"
            description="No issues matched your active search or filter criteria."
            action={
              <Button variant="outline" size="sm" onClick={resetFilters}>
                <RotateCcw />
                Clear filters
              </Button>
            }
          />
        ) : (
          <KanbanBoard
            issues={issues}
            visibleStatuses={visibleStatuses}
            showProjectBadge
            canManage={canDragOnBoard}
            onSelectIssue={handleSelectBoardIssue}
            onCreateInStatus={
              createProjectId ? openCreateWithStatus : undefined
            }
          />
        )}
      </div>

      {createProjectId ? (
        <IssueCreateDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          projectId={createProjectId}
          members={createMembersQuery.data ?? []}
          defaultStatus={createDefaultStatus}
        />
      ) : null}

      <IssueDetailDialog
        open={Boolean(activeIssueId)}
        onOpenChange={handleCloseDetail}
        issueId={activeIssueId}
        projectId={activeProjectId}
        projectKey={activeProjectKey}
        projectName={activeProjectName}
        members={detailMembers}
        canManage={canManageDetail}
        canDelete={canDeleteDetail}
      />
    </div>
  )
}
