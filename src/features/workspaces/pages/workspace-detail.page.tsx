import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock3,
  FolderKanban,
  Hash,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react'
import { DetailList, DetailRow } from '@/components/common/detail-list'
import { EmptyState } from '@/components/common/empty-state'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { ProjectCard } from '@/features/projects/components/project-card'
import { ProjectFormDialog } from '@/features/projects/components/project-form-dialog'
import { useWorkspaceProjects } from '@/features/projects/projects.hooks'
import { toApiError } from '@/lib/api-error'
import { WorkspaceDeleteDialog } from '../components/workspace-delete-dialog'
import { WorkspaceFormDialog } from '../components/workspace-form-dialog'
import { WorkspaceMembersCard } from '../components/workspace-members-card'
import { WorkspaceRoleBadge } from '../components/workspace-role-badge'
import { useWorkspace, useWorkspaces } from '../workspaces.hooks'

export function WorkspaceDetailPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>()
  const workspaceQuery = useWorkspace(workspaceId)
  const workspacesQuery = useWorkspaces()
  const projectsQuery = useWorkspaceProjects(workspaceId)
  const { data: currentUser } = useCurrentUser()
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [createProjectOpen, setCreateProjectOpen] = useState(false)

  const workspace = workspaceQuery.data
  const membership = workspacesQuery.data?.find(
    (item) => item.id === workspaceId,
  )
  const role = membership?.role
  const canEdit = role === 'owner' || role === 'admin'
  const canDelete = role === 'owner'
  const canCreateProject = role === 'owner' || role === 'admin'

  const backLink = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
      <Link to="/workspaces">
        <ArrowLeft />
        All workspaces
      </Link>
    </Button>
  )

  if (!workspaceId) {
    return (
      <PageContainer>
        {backLink}
        <ErrorState message="Workspace not found." />
      </PageContainer>
    )
  }

  if (workspaceQuery.isLoading) {
    return (
      <PageContainer>
        {backLink}
        <LoadingState label="Loading workspace..." />
      </PageContainer>
    )
  }

  if (workspaceQuery.isError || !workspace) {
    return (
      <PageContainer>
        {backLink}
        <ErrorState
          message={
            workspaceQuery.isError
              ? toApiError(workspaceQuery.error).message
              : 'Workspace not found.'
          }
          onRetry={() => void workspaceQuery.refetch()}
        />
      </PageContainer>
    )
  }

  const projects = projectsQuery.data ?? []

  return (
    <PageContainer>
      {backLink}

      <PageHeader
        leading={
          <div className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-lg">
            <Building2 className="size-5" aria-hidden="true" />
          </div>
        }
        title={workspace.name}
        description={workspace.description || `Workspace /${workspace.slug}`}
        badge={role ? <WorkspaceRoleBadge role={role} /> : undefined}
        actions={
          <>
            {canCreateProject ? (
              <Button size="sm" onClick={() => setCreateProjectOpen(true)}>
                <Plus />
                New project
              </Button>
            ) : null}
            {canEdit ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil />
                Edit
              </Button>
            ) : null}
            {canDelete ? (
              <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 />
                Delete
              </Button>
            ) : null}
          </>
        }
      />

      <Tabs defaultValue="projects" className="space-y-5">
        <TabsList variant="line" className="w-full justify-start border-b">
          <TabsTrigger value="projects">
            <FolderKanban />
            Projects ({projects.length})
          </TabsTrigger>
          <TabsTrigger value="members">
            <Users />
            Members
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings />
            Details &amp; Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="projects">
          {projectsQuery.isLoading ? (
            <LoadingState label="Loading projects..." />
          ) : projectsQuery.isError ? (
            <ErrorState
              message={toApiError(projectsQuery.error).message}
              onRetry={() => void projectsQuery.refetch()}
            />
          ) : projects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description={
                canCreateProject
                  ? 'Create the first project to start organizing issues on a Kanban board.'
                  : 'Projects created by workspace admins will appear here.'
              }
              action={
                canCreateProject ? (
                  <Button size="sm" onClick={() => setCreateProjectOpen(true)}>
                    <Plus />
                    Create project
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  workspaceId={workspace.id}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="members">
          <WorkspaceMembersCard
            workspaceId={workspace.id}
            currentUserRole={role}
            currentUserId={currentUser?.id}
          />
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <Card className="py-0">
              <CardHeader className="border-b py-4">
                <CardTitle className="text-base">About this workspace</CardTitle>
                <CardDescription>
                  General information and description visible to workspace
                  members.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5">
                <p
                  className={
                    workspace.description
                      ? 'text-sm leading-relaxed whitespace-pre-line'
                      : 'text-muted-foreground text-sm italic'
                  }
                >
                  {workspace.description || 'No description provided.'}
                </p>

                {canEdit || canDelete ? (
                  <div className="mt-6 flex flex-wrap gap-2 border-t pt-4">
                    {canEdit ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditOpen(true)}
                      >
                        <Pencil />
                        Edit workspace details
                      </Button>
                    ) : null}
                    {canDelete ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteOpen(true)}
                      >
                        <Trash2 />
                        Delete workspace
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <Card className="py-0">
              <CardHeader className="border-b py-4">
                <CardTitle className="text-base">Metadata</CardTitle>
              </CardHeader>
              <CardContent className="px-5 py-2">
                <DetailList>
                  <DetailRow icon={Hash} label="Slug">
                    <span className="font-mono text-xs">/{workspace.slug}</span>
                  </DetailRow>
                  <DetailRow icon={ShieldCheck} label="Your role">
                    {role ? (
                      <WorkspaceRoleBadge role={role} />
                    ) : (
                      <span className="text-muted-foreground">Unavailable</span>
                    )}
                  </DetailRow>
                  <DetailRow icon={CalendarDays} label="Created">
                    {format(new Date(workspace.createdAt), 'MMM d, yyyy')}
                  </DetailRow>
                  <DetailRow icon={Clock3} label="Updated">
                    {format(new Date(workspace.updatedAt), 'MMM d, yyyy')}
                  </DetailRow>
                </DetailList>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <WorkspaceFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        workspace={workspace}
      />
      <WorkspaceDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        workspace={workspace}
        onDeleted={() => navigate('/workspaces', { replace: true })}
      />
      <ProjectFormDialog
        open={createProjectOpen}
        onOpenChange={setCreateProjectOpen}
        workspaceId={workspace.id}
      />
    </PageContainer>
  )
}
