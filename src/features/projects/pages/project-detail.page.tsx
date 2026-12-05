import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  FolderKanban,
  Hash,
  Pencil,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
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
import { Separator } from '@/components/ui/separator'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { toApiError } from '@/lib/api-error'
import { ProjectDeleteDialog } from '../components/project-delete-dialog'
import { ProjectFormDialog } from '../components/project-form-dialog'
import { ProjectMembersCard } from '../components/project-members-card'
import { useProject } from '../projects.hooks'

interface DetailRowProps {
  icon: LucideIcon
  label: string
  children: ReactNode
}

function DetailRow({ icon: Icon, label, children }: DetailRowProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted-foreground flex items-center gap-2">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {label}
      </span>
      <span className="text-right font-medium">{children}</span>
    </div>
  )
}

export function ProjectDetailPage() {
  const { workspaceId, projectId } = useParams<{
    workspaceId: string
    projectId: string
  }>()
  const projectQuery = useProject(projectId)
  const workspacesQuery = useWorkspaces()
  const { data: currentUser } = useCurrentUser()
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const project = projectQuery.data
  const role = workspacesQuery.data?.find((w) => w.id === workspaceId)?.role
  const canEdit = role === 'owner' || role === 'admin'
  const canDelete = role === 'owner'

  const backLink = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
      <Link to={workspaceId ? `/workspaces/${workspaceId}` : '/workspaces'}>
        <ArrowLeft />
        Workspace
      </Link>
    </Button>
  )

  if (!workspaceId || !projectId) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {backLink}
        <ErrorState message="Project not found." />
      </main>
    )
  }

  if (projectQuery.isLoading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {backLink}
        <LoadingState label="Loading project..." />
      </main>
    )
  }

  if (projectQuery.isError || !project) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {backLink}
        <ErrorState
          message={
            projectQuery.isError
              ? toApiError(projectQuery.error).message
              : 'Project not found.'
          }
          onRetry={() => void projectQuery.refetch()}
        />
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {backLink}

      <div className="mb-6 flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-lg">
            <FolderKanban className="size-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
              <span className="text-muted-foreground rounded-md border px-2 py-0.5 font-mono text-xs font-medium">
                {project.key}
              </span>
            </div>
            <p className="text-muted-foreground mt-1 text-sm">
              Project in this workspace
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link to={`/workspaces/${workspaceId}/projects/${projectId}/issues`}>
              Issues
            </Link>
          </Button>
          {canEdit ? (
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil />
              Edit
            </Button>
          ) : null}
          {canDelete ? (
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 />
              Delete
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader>
            <CardTitle>About this project</CardTitle>
            <CardDescription>Track work and issues for this project.</CardDescription>
          </CardHeader>
          <CardContent>
            <p
              className={
                project.description
                  ? 'text-sm leading-relaxed whitespace-pre-line'
                  : 'text-muted-foreground text-sm italic'
              }
            >
              {project.description || 'No description provided.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Project details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <DetailRow icon={Hash} label="Key">
              <span className="font-mono text-xs">{project.key}</span>
            </DetailRow>
            <Separator />
            <DetailRow icon={CalendarDays} label="Created">
              {format(new Date(project.createdAt), 'MMM d, yyyy')}
            </DetailRow>
            <Separator />
            <DetailRow icon={Clock3} label="Last updated">
              {format(new Date(project.updatedAt), 'MMM d, yyyy')}
            </DetailRow>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <ProjectMembersCard
          projectId={project.id}
          workspaceId={workspaceId}
          workspaceRole={role}
          currentUserId={currentUser?.id}
        />
      </div>

      <ProjectFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        workspaceId={workspaceId}
        project={project}
      />

      <ProjectDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        workspaceId={workspaceId}
        project={project}
        onDeleted={() => navigate(`/workspaces/${workspaceId}`, { replace: true })}
      />
    </main>
  )
}
