import { useEffect, useMemo, useState } from 'react'
import { FolderKanban, Plus, RotateCcw, Search } from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { StaggerContainer, StaggerItem } from '@/components/common/motion'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { ErrorState } from '@/components/feedback/error-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { ProjectCard } from '../components/project-card'
import { ProjectFormDialog } from '../components/project-form-dialog'
import { useAllProjects } from '../projects.hooks'

function ProjectsGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="border-border bg-surface rounded-lg border p-5 shadow-[var(--shadow-card)]"
        >
          <div className="flex items-start justify-between">
            <Skeleton className="size-10 rounded-sm" />
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-4 w-40" />
          <Skeleton className="mt-2 h-3.5 w-full" />
          <Skeleton className="mt-4 h-12 w-full rounded-sm" />
        </div>
      ))}
    </div>
  )
}

export function ProjectsPage() {
  const workspacesQuery = useWorkspaces()
  const workspaces = useMemo(
    () => workspacesQuery.data ?? [],
    [workspacesQuery.data],
  )

  const [workspaceFilter, setWorkspaceFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sortBy, setSortBy] = useState<'createdAt' | 'updatedAt'>('updatedAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [createOpen, setCreateOpen] = useState(false)
  const [targetWorkspaceId, setTargetWorkspaceId] = useState<string>('')

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(search), 250)
    return () => window.clearTimeout(t)
  }, [search])

  const manageableWorkspaces = useMemo(
    () =>
      workspaces.filter((w) => w.role === 'owner' || w.role === 'admin'),
    [workspaces],
  )

  const selectedCreateWorkspaceId =
    (workspaceFilter !== 'all' &&
    manageableWorkspaces.some((w) => w.id === workspaceFilter)
      ? workspaceFilter
      : targetWorkspaceId || manageableWorkspaces[0]?.id) ?? ''

  const params = useMemo(
    () => ({
      workspaceId: workspaceFilter === 'all' ? undefined : workspaceFilter,
      search: debouncedSearch || undefined,
      sortBy,
      sortOrder,
      limit: 100,
      offset: 0,
    }),
    [workspaceFilter, debouncedSearch, sortBy, sortOrder],
  )

  const projectsQuery = useAllProjects(params)
  const projects = projectsQuery.data ?? []

  const hasFilters =
    Boolean(search.trim()) ||
    workspaceFilter !== 'all' ||
    sortBy !== 'updatedAt' ||
    sortOrder !== 'desc'

  const resetFilters = () => {
    setWorkspaceFilter('all')
    setSearch('')
    setDebouncedSearch('')
    setSortBy('updatedAt')
    setSortOrder('desc')
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Portfolio"
        title="Projects"
        description="Browse and manage projects across all workspaces you belong to."
        actions={
          manageableWorkspaces.length > 0 ? (
            <Button
              size="sm"
              onClick={() => {
                setTargetWorkspaceId(selectedCreateWorkspaceId)
                setCreateOpen(true)
              }}
            >
              <Plus />
              Create project
            </Button>
          ) : null
        }
      />

      {/* Unified Filter Bar */}
      <div className="border-border bg-surface mb-6 flex flex-col gap-3 rounded-lg border p-3.5 shadow-[var(--shadow-card)] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search
              className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by project name or key..."
              className="pl-9"
              aria-label="Search projects"
            />
          </div>

          <Select value={workspaceFilter} onValueChange={setWorkspaceFilter}>
            <SelectTrigger className="w-full sm:w-[200px]" aria-label="Filter by workspace">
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
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as 'createdAt' | 'updatedAt')}
          >
            <SelectTrigger className="w-[155px]" aria-label="Sort by">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updatedAt">Last updated</SelectItem>
              <SelectItem value="createdAt">Created date</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sortOrder}
            onValueChange={(v) => setSortOrder(v as 'asc' | 'desc')}
          >
            <SelectTrigger className="w-[135px]" aria-label="Sort order">
              <SelectValue placeholder="Order" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Newest first</SelectItem>
              <SelectItem value="asc">Oldest first</SelectItem>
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

      {projectsQuery.isLoading ? (
        <ProjectsGridSkeleton />
      ) : projectsQuery.isError ? (
        <ErrorState
          message={toApiError(projectsQuery.error).message}
          onRetry={() => void projectsQuery.refetch()}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={hasFilters ? Search : FolderKanban}
          title={hasFilters ? 'No matching projects' : 'No projects yet'}
          description={
            hasFilters
              ? 'Try adjusting your workspace filter or search keywords.'
              : 'Create a project inside one of your workspaces to begin tracking issues.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                <RotateCcw />
                Clear filters
              </Button>
            ) : manageableWorkspaces.length > 0 ? (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus />
                Create project
              </Button>
            ) : undefined
          }
        />
      ) : (
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <StaggerItem key={project.id}>
              <ProjectCard
                project={project}
                workspaceId={project.workspaceId}
              />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}

      {selectedCreateWorkspaceId ? (
        <ProjectFormDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          workspaceId={selectedCreateWorkspaceId}
        />
      ) : null}
    </PageContainer>
  )
}
