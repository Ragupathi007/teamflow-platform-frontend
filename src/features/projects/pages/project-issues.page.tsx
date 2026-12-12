import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, KanbanSquare, Plus, RotateCcw } from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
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
import { useProjectIssues } from '../issues.hooks'
import type { IssueFilters, IssueStatus } from '../issues.types'
import { useProjectMembers } from '../project-members.hooks'
import { useProject } from '../projects.hooks'

const DEFAULT_FILTERS: IssueFilters = {
  status: 'all',
  type: 'all',
  priority: 'all',
  assigneeId: 'all',
  reporterId: 'all',
  search: '',
  sortBy: 'updatedAt',
  sortOrder: 'desc',
}

function KanbanSkeleton() {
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

export function ProjectIssuesPage() {
  const { workspaceId, projectId } = useParams<{
    workspaceId: string
    projectId: string
  }>()
  const projectQuery = useProject(projectId)
  const membersQuery = useProjectMembers(projectId)
  const workspacesQuery = useWorkspaces()
  const { data: currentUser } = useCurrentUser()

  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS)
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput)
    }, 220)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const queryFilters = useMemo(
    () => ({
      ...filters,
      search: debouncedSearch || undefined,
      limit: 100,
      offset: 0,
    }),
    [filters, debouncedSearch],
  )
  const issuesQuery = useProjectIssues(projectId, queryFilters)

  const [createOpen, setCreateOpen] = useState(false)
  const [createDefaultStatus, setCreateDefaultStatus] =
    useState<IssueStatus>('todo')
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)

  const project = projectQuery.data
  const workspaceRole = workspacesQuery.data?.find(
    (w) => w.id === workspaceId,
  )?.role
  const members = useMemo(
    () => membersQuery.data ?? [],
    [membersQuery.data],
  )
  const myProjectRole = members.find((m) => m.userId === currentUser?.id)?.role

  const canManage = useMemo(() => {
    if (workspaceRole === 'owner' || workspaceRole === 'admin') return true
    return ['lead', 'admin', 'member'].includes(myProjectRole ?? '')
  }, [workspaceRole, myProjectRole])

  const canDelete = useMemo(() => {
    if (workspaceRole === 'owner' || workspaceRole === 'admin') return true
    return ['lead', 'admin'].includes(myProjectRole ?? '')
  }, [workspaceRole, myProjectRole])

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setSearchInput('')
    setDebouncedSearch('')
  }

  const openCreateWithStatus = (status: IssueStatus = 'todo') => {
    setCreateDefaultStatus(status)
    setCreateOpen(true)
  }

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

  if (!workspaceId || !projectId) {
    return (
      <PageContainer>
        <ErrorState message="Project not found." />
      </PageContainer>
    )
  }

  if (projectQuery.isLoading) {
    return (
      <PageContainer>
        <LoadingState label="Loading project..." />
      </PageContainer>
    )
  }

  if (projectQuery.isError || !project) {
    return (
      <PageContainer>
        <ErrorState
          message={
            projectQuery.isError
              ? toApiError(projectQuery.error).message
              : 'Project not found.'
          }
          onRetry={() => void projectQuery.refetch()}
        />
      </PageContainer>
    )
  }

  const visibleStatuses =
    filters.status && filters.status !== 'all'
      ? [filters.status]
      : ISSUE_STATUSES

  const hasAnyFilter =
    Boolean(debouncedSearch.trim()) ||
    (filters.status && filters.status !== 'all') ||
    (filters.type && filters.type !== 'all') ||
    (filters.priority && filters.priority !== 'all') ||
    (filters.assigneeId && filters.assigneeId !== 'all') ||
    (filters.reporterId && filters.reporterId !== 'all') ||
    (filters.sortBy && filters.sortBy !== 'updatedAt') ||
    (filters.sortOrder && filters.sortOrder !== 'desc')

  return (
    <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col overflow-hidden px-4 py-5 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Project board"
        title={project.name}
        description="Drag cards across columns to update workflow status in real time."
        badge={
          <Badge variant="outline" className="font-mono text-xs">
            {project.key}
          </Badge>
        }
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
          <>
            <Button asChild variant="outline" size="sm">
              <Link to={`/workspaces/${workspaceId}/projects/${projectId}`}>
                <ArrowLeft />
                Overview
              </Link>
            </Button>
            {canManage ? (
              <Button size="sm" onClick={() => openCreateWithStatus('todo')}>
                <Plus />
                Create issue
              </Button>
            ) : null}
          </>
        }
        className="mb-4 pb-4"
      />

      <IssuesFilterBar
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        filters={filters}
        onFiltersChange={setFilters}
        onResetFilters={resetFilters}
        members={members}
      />

      <div className="min-h-0 flex-1">
        {issuesQuery.isLoading ? (
          <KanbanSkeleton />
        ) : issuesQuery.isError ? (
          <ErrorState
            message={toApiError(issuesQuery.error).message}
            onRetry={() => void issuesQuery.refetch()}
          />
        ) : issues.length === 0 && hasAnyFilter ? (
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
            projectId={projectId}
            projectKey={project.key}
            issues={issues}
            members={members}
            visibleStatuses={visibleStatuses}
            canManage={canManage}
            onSelectIssue={(issue: BoardIssue) => setSelectedIssueId(issue.id)}
            onCreateInStatus={openCreateWithStatus}
          />
        )}
      </div>

      <IssueCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        projectId={projectId}
        members={members}
        defaultStatus={createDefaultStatus}
      />

      <IssueDetailDialog
        open={Boolean(selectedIssueId)}
        onOpenChange={(open) => {
          if (!open) setSelectedIssueId(null)
        }}
        issueId={selectedIssueId}
        projectId={projectId}
        projectKey={project.key}
        projectName={project.name}
        members={members}
        canManage={canManage}
        canDelete={canDelete}
      />
    </div>
  )
}
