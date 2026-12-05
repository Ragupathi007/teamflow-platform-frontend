import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Plus, Search } from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { ErrorState } from '@/components/feedback/error-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
        <div key={index} className="bg-card rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-md" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="mt-4 h-3.5 w-full" />
          <Skeleton className="mt-1.5 h-3.5 w-3/4" />
          <div className="mt-4 flex items-center justify-between border-t pt-3">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function WorkspacesPage() {
  const workspacesQuery = useWorkspaces()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editingWorkspace, setEditingWorkspace] =
    useState<WorkspaceWithRole | null>(null)
  const [deletingWorkspace, setDeletingWorkspace] =
    useState<WorkspaceWithRole | null>(null)

  const workspaces = useMemo(
    () => workspacesQuery.data ?? [],
    [workspacesQuery.data],
  )

  const filteredWorkspaces = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return workspaces
    return workspaces.filter(
      (ws) =>
        ws.name.toLowerCase().includes(query) ||
        ws.slug.toLowerCase().includes(query),
    )
  }, [workspaces, search])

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

      {!workspacesQuery.isLoading &&
      !workspacesQuery.isError &&
      workspaces.length > 0 ? (
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter workspaces..."
              className="pl-9"
              aria-label="Filter workspaces"
            />
          </div>
          <p className="text-muted-foreground text-xs tabular-nums">
            Showing {filteredWorkspaces.length} of {workspaces.length}{' '}
            {workspaces.length === 1 ? 'workspace' : 'workspaces'}
          </p>
        </div>
      ) : null}

      {workspacesQuery.isLoading ? (
        <WorkspaceGridSkeleton />
      ) : workspacesQuery.isError ? (
        <ErrorState
          message={toApiError(workspacesQuery.error).message}
          onRetry={() => void workspacesQuery.refetch()}
        />
      ) : workspaces.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No workspaces yet"
          description="Create your first workspace to start organizing projects and inviting your team."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus />
              Create workspace
            </Button>
          }
        />
      ) : filteredWorkspaces.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching workspaces"
          description="Try a different name or slug filter."
          action={
            <Button variant="outline" size="sm" onClick={() => setSearch('')}>
              Clear filter
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredWorkspaces.map((workspace) => (
            <WorkspaceCard
              key={workspace.id}
              workspace={workspace}
              onEdit={setEditingWorkspace}
              onDelete={setDeletingWorkspace}
            />
          ))}
        </div>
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
