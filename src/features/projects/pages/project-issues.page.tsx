import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, RotateCcw } from 'lucide-react'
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
import { ISSUE_STATUSES } from '../issues.constants'
import { IssueCreateDialog } from '../components/issues/issue-create-dialog'
import { IssueDetailDialog } from '../components/issues/issue-detail-dialog'
import {
  IssuesFilterBar,
  type IssuesViewMode,
} from '../components/issues/issues-filter-bar'
import { IssuesTable } from '../components/issues/issues-table'
import { KanbanBoard } from '../components/issues/kanban-board'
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
  sortBy: 'createdAt',
  sortOrder: 'desc',
}

function KanbanSkeleton() {
  return (
    <div className="flex h-full gap-3.5 overflow-x-auto pb-2">
      {ISSUE_STATUSES.map((status) => (
        <div
          key={status}
          className="bg-surface-subtle flex h-full w-[292px] shrink-0 flex-col rounded-lg border p-3 sm:w-[304px]"
        >
          <Skeleton className="h-5 w-28" />
          <div className="mt-4 space-y-2.5">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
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

  const [viewMode, setViewMode] = useState<IssuesViewMode>('board')
  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS)
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(0)
  const pageSize = 50

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput)
    }, 200)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    setPage(0)
  }, [filters.status, filters.type, filters.priority, filters.assigneeId, filters.reporterId, filters.sortBy, filters.sortOrder, debouncedSearch])

  const queryFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch, limit: pageSize, offset: page * pageSize }),
    [filters, debouncedSearch, page],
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
    setPage(0)
  }

  const openCreateWithStatus = (status: IssueStatus = 'todo') => {
    setCreateDefaultStatus(status)
    setCreateOpen(true)
  }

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

  const issues = issuesQuery.data ?? []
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
    (filters.sortBy && filters.sortBy !== 'createdAt') ||
    (filters.sortOrder && filters.sortOrder !== 'desc')

  return (
    <div
      className={
        viewMode === 'board'
          ? 'flex h-full flex-col overflow-hidden px-4 py-5 sm:px-6'
          : 'mx-auto w-full max-w-7xl px-4 py-5 sm:px-6'
      }
    >
      <PageHeader
        title="Issues"
        description={`Track and update issues for ${project.name}`}
        badge={
          <Badge variant="outline" className="font-mono text-xs">
            {project.key}
          </Badge>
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
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        filters={filters}
        onFiltersChange={setFilters}
        onResetFilters={resetFilters}
        members={members}
      />

      {viewMode === 'board' ? (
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
              title="No matching issues"
              description="No issues matched your active search or filter criteria."
              action={
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  <RotateCcw />
                  Reset filters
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
              onSelectIssue={setSelectedIssueId}
              onCreateInStatus={openCreateWithStatus}
            />
          )}
        </div>
      ) : (
        <div>
          {issuesQuery.isLoading ? (
            <LoadingState label="Loading issues..." />
          ) : issuesQuery.isError ? (
            <ErrorState
              message={toApiError(issuesQuery.error).message}
              onRetry={() => void issuesQuery.refetch()}
            />
          ) : issues.length === 0 ? (
            <EmptyState
              title="No issues found"
              description={
                hasAnyFilter
                  ? 'Adjust or reset your filters to view matching issues.'
                  : 'Create your first issue to start tracking work.'
              }
              action={
                hasAnyFilter ? (
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    <RotateCcw />
                    Reset filters
                  </Button>
                ) : canManage ? (
                  <Button size="sm" onClick={() => openCreateWithStatus('todo')}>
                    <Plus />
                    Create issue
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <IssuesTable
                issues={issues}
                projectKey={project.key}
                members={members}
                onSelectIssue={setSelectedIssueId}
              />
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-muted-foreground text-sm">Page {page + 1}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0 || issuesQuery.isFetching}>Previous</Button>
                  <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={issues.length < pageSize || issuesQuery.isFetching}>Next</Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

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
        members={members}
        canManage={canManage}
        canDelete={canDelete}
      />
    </div>
  )
}
