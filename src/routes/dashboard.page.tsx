import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import {
  ArrowRight,
  Building2,
  FolderKanban,
  KanbanSquare,
  Plus,
  UserRound,
} from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { ProjectFormDialog } from '@/features/projects/components/project-form-dialog'
import { useWorkspaceProjects } from '@/features/projects/projects.hooks'
import { WorkspaceFormDialog } from '@/features/workspaces/components/workspace-form-dialog'
import { WorkspaceRoleBadge } from '@/features/workspaces/components/workspace-role-badge'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { toApiError } from '@/lib/api-error'

function WorkspaceProjectsList({
  workspaceId,
  workspaceName,
  canCreateProject,
  onCreateProject,
}: {
  workspaceId: string
  workspaceName: string
  canCreateProject: boolean
  onCreateProject: () => void
}) {
  const projectsQuery = useWorkspaceProjects(workspaceId)
  const projects = projectsQuery.data ?? []

  if (projectsQuery.isLoading) {
    return (
      <div className="space-y-2.5">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    )
  }

  if (projectsQuery.isError) {
    return (
      <ErrorState
        message={toApiError(projectsQuery.error).message}
        onRetry={() => void projectsQuery.refetch()}
      />
    )
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={FolderKanban}
        title={`No projects in ${workspaceName}`}
        description={
          canCreateProject
            ? 'Create a project to organize issues on a Kanban board.'
            : 'Projects created in this workspace will appear here.'
        }
        action={
          canCreateProject ? (
            <Button size="sm" onClick={onCreateProject}>
              <Plus />
              Create project
            </Button>
          ) : undefined
        }
      />
    )
  }

  return (
    <div className="divide-border divide-y rounded-md border">
      {projects.map((project) => (
        <div
          key={project.id}
          className="hover:bg-muted/35 flex flex-col gap-3 px-4 py-3 transition-colors sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-[11px]">
                {project.key}
              </Badge>
              <Link
                to={`/workspaces/${workspaceId}/projects/${project.id}`}
                className="truncate text-sm font-medium hover:underline"
              >
                {project.name}
              </Link>
            </div>
            <p className="text-muted-foreground mt-1 truncate text-xs">
              {project.description || 'No description'} · Updated{' '}
              {formatDistanceToNow(new Date(project.updatedAt), {
                addSuffix: true,
              })}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button asChild variant="outline" size="sm">
              <Link
                to={`/workspaces/${workspaceId}/projects/${project.id}/issues`}
              >
                <KanbanSquare />
                Board
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link to={`/workspaces/${workspaceId}/projects/${project.id}`}>
                Overview
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const workspacesQuery = useWorkspaces()
  const workspaces = workspacesQuery.data ?? []

  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>('')
  const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false)
  const [createProjectOpen, setCreateProjectOpen] = useState(false)

  const activeWorkspace =
    workspaces.find((w) => w.id === selectedWorkspaceId) ?? workspaces[0]
  const projectsQuery = useWorkspaceProjects(activeWorkspace?.id)
  const firstName = user?.name.split(' ')[0] ?? 'there'
  const canCreateProject =
    activeWorkspace?.role === 'owner' || activeWorkspace?.role === 'admin'

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${firstName}`}
        description="Jump straight into your workspaces, projects, and issue boards."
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
            {activeWorkspace ? (
              <Button asChild size="sm">
                <Link to={`/workspaces/${activeWorkspace.id}`}>
                  Open {activeWorkspace.name}
                  <ArrowRight />
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      {/* Compact Metrics Strip */}
      <div className="bg-card mb-6 grid divide-y rounded-lg border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-4 py-3.5">
          <p className="text-muted-foreground text-xs font-medium">
            Workspaces
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {workspacesQuery.isLoading ? '—' : workspaces.length}
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-muted-foreground text-xs font-medium">
            Projects in active workspace
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {!activeWorkspace
              ? '0'
              : projectsQuery.isLoading
                ? '—'
                : (projectsQuery.data?.length ?? 0)}
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-muted-foreground text-xs font-medium">
            Active workspace role
          </p>
          <div className="mt-1.5">
            {activeWorkspace ? (
              <WorkspaceRoleBadge role={activeWorkspace.role} />
            ) : (
              <span className="text-muted-foreground text-sm">No workspace</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(280px,1fr)]">
        {/* Active Workspace Projects */}
        <Card className="py-0">
          <CardHeader className="border-b py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Workspace projects</CardTitle>
                <CardDescription>
                  {activeWorkspace
                    ? `Projects inside ${activeWorkspace.name}`
                    : 'Create a workspace to start organizing projects.'}
                </CardDescription>
              </div>
              {workspaces.length > 1 ? (
                <Select
                  value={activeWorkspace?.id}
                  onValueChange={setSelectedWorkspaceId}
                >
                  <SelectTrigger className="h-8 w-full sm:w-52">
                    <SelectValue placeholder="Switch workspace" />
                  </SelectTrigger>
                  <SelectContent>
                    {workspaces.map((ws) => (
                      <SelectItem key={ws.id} value={ws.id}>
                        {ws.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}
            </div>
          </CardHeader>

          <CardContent className="p-4">
            {workspacesQuery.isLoading ? (
              <div className="space-y-2.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : workspacesQuery.isError ? (
              <ErrorState
                message={toApiError(workspacesQuery.error).message}
                onRetry={() => void workspacesQuery.refetch()}
              />
            ) : activeWorkspace ? (
              <WorkspaceProjectsList
                workspaceId={activeWorkspace.id}
                workspaceName={activeWorkspace.name}
                canCreateProject={Boolean(canCreateProject)}
                onCreateProject={() => setCreateProjectOpen(true)}
              />
            ) : (
              <EmptyState
                icon={Building2}
                title="No workspaces yet"
                description="Create your first workspace to organize projects, invite team members, and manage issue boards."
                action={
                  <Button
                    size="sm"
                    onClick={() => setCreateWorkspaceOpen(true)}
                  >
                    <Plus />
                    Create workspace
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>

        {/* Right Rail: Workspaces Directory & Quick Navigation */}
        <div className="space-y-6">
          <Card className="py-0">
            <CardHeader className="border-b py-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">Your workspaces</CardTitle>
                  <CardDescription>Quick access across teams</CardDescription>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/workspaces">View all</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-3">
              {workspacesQuery.isLoading ? (
                <div className="space-y-2 p-1">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <Skeleton key={i} className="h-11 w-full" />
                  ))}
                </div>
              ) : workspaces.length === 0 ? (
                <p className="text-muted-foreground px-2 py-4 text-center text-xs">
                  No workspaces created yet.
                </p>
              ) : (
                <div className="space-y-1">
                  {workspaces.slice(0, 5).map((ws) => (
                    <Link
                      key={ws.id}
                      to={`/workspaces/${ws.id}`}
                      className="hover:bg-muted/60 flex items-center justify-between gap-3 rounded-md px-2.5 py-2 transition-colors"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-md">
                          <Building2 className="size-3.5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {ws.name}
                          </p>
                          <p className="text-muted-foreground truncate font-mono text-[11px]">
                            /{ws.slug}
                          </p>
                        </div>
                      </div>
                      <WorkspaceRoleBadge role={ws.role} />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="py-0">
            <CardHeader className="border-b py-4">
              <CardTitle className="text-base">Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 p-3">
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start"
                onClick={() => setCreateWorkspaceOpen(true)}
              >
                <Plus />
                Create a workspace
              </Button>
              {activeWorkspace && canCreateProject ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => setCreateProjectOpen(true)}
                >
                  <FolderKanban />
                  New project in {activeWorkspace.name}
                </Button>
              ) : null}
              <Button asChild variant="ghost" className="w-full justify-start">
                <Link to="/profile">
                  <UserRound />
                  Profile &amp; appearance
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <WorkspaceFormDialog
        open={createWorkspaceOpen}
        onOpenChange={setCreateWorkspaceOpen}
        onSaved={(ws) => navigate(`/workspaces/${ws.id}`)}
      />

      {activeWorkspace ? (
        <ProjectFormDialog
          open={createProjectOpen}
          onOpenChange={setCreateProjectOpen}
          workspaceId={activeWorkspace.id}
        />
      ) : null}
    </PageContainer>
  )
}
