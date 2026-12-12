import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Plus, RotateCcw, Search } from 'lucide-react'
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
import { toApiError } from '@/lib/api-error'
import { WorkspaceCard } from '../components/workspace-card'
import { WorkspaceDeleteDialog } from '../components/workspace-delete-dialog'
import { WorkspaceFormDialog } from '../components/workspace-form-dialog'
import { useWorkspaces } from '../workspaces.hooks'
import type { WorkspaceWithRole } from '../workspaces.types'

function WorkspaceGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="border-border bg-surface rounded-lg border p-5 shadow-[var(--shadow-card)]"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-sm" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="mt-4 h-3.5 w-full" />
          <Skeleton className="mt-1.5 h-3.5 w-3/4" />
          <div className="border-border mt-4 flex items-center justify-between border-t pt-3.5">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function WorkspacesPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sortBy, setSortBy] = useState<'createdAt' | 'updatedAt'>('createdAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [createOpen, setCreateOpen] = useState(false)
  const [editingWorkspace, setEditingWorkspace] =
    useState<WorkspaceWithRole | null>(null)
  const [deletingWorkspace, setDeletingWorkspace] =
    useState<WorkspaceWithRole | null>(null)

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(search), 250)
    return () => window.clearTimeout(t)
  }, [search])

  const params = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      sortBy,
      sortOrder,
      limit: 100,
      offset: 0,
    }),
    [debouncedSearch, sortBy, sortOrder],
  )
  const workspacesQuery = useWorkspaces(params)

  const workspaces = useMemo(
    () => workspacesQuery.data ?? [],
    [workspacesQuery.data],
  )

  const hasFilters =
    Boolean(search) || sortBy !== 'createdAt' || sortOrder !== 'desc'

  const resetFilters = () => {
    setSearch('')
    setDebouncedSearch('')
    setSortBy('createdAt')
    setSortOrder('desc')
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Directory"
        title="Workspaces"
        description="Manage the shared spaces where your teams organize projects and issues."
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus />
            Create workspace
          </Button>
        }
      />

      <div className="border-border bg-surface mb-6 flex flex-col gap-3 rounded-lg border p-3.5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or slug..."
            className="pl-9"
            aria-label="Search workspaces"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as 'createdAt' | 'updatedAt')}
          >
            <SelectTrigger className="w-[150px]" aria-label="Sort by">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Created date</SelectItem>
              <SelectItem value="updatedAt">Updated date</SelectItem>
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

      {workspacesQuery.isLoading ? (
        <WorkspaceGridSkeleton />
      ) : workspacesQuery.isError ? (
        <ErrorState
          message={toApiError(workspacesQuery.error).message}
          onRetry={() => void workspacesQuery.refetch()}
        />
      ) : workspaces.length === 0 ? (
        <EmptyState
          icon={debouncedSearch ? Search : Building2}
          title={
            debouncedSearch ? 'No matching workspaces' : 'No workspaces yet'
          }
          description={
            debouncedSearch
              ? 'Try a different name or slug.'
              : 'Create your first workspace to start organizing projects and inviting your team.'
          }
          action={
            debouncedSearch ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear search
              </Button>
            ) : (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus />
                Create workspace
              </Button>
            )
          }
        />
      ) : (
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {workspaces.map((workspace) => (
            <StaggerItem key={workspace.id}>
              <WorkspaceCard
                workspace={workspace}
                onEdit={setEditingWorkspace}
                onDelete={setDeletingWorkspace}
              />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}

      <WorkspaceFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSaved={(workspace) => navigate(`/workspaces/${workspace.id}`)}
      />

      <WorkspaceFormDialog
        open={editingWorkspace !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingWorkspace(null)
          }
        }}
        workspace={editingWorkspace}
      />

      <WorkspaceDeleteDialog
        open={deletingWorkspace !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingWorkspace(null)
          }
        }}
        workspace={deletingWorkspace}
      />
    </PageContainer>
  )
}
