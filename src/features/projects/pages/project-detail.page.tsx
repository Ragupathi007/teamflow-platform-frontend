import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  FolderKanban,
  Hash,
  KanbanSquare,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react'
import { DetailList, DetailRow } from '@/components/common/detail-list'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { toApiError } from '@/lib/api-error'
import { ProjectDeleteDialog } from '../components/project-delete-dialog'
import { ProjectFormDialog } from '../components/project-form-dialog'
import { ProjectMembersCard } from '../components/project-members-card'
import { useProjectIssues } from '../issues.hooks'
import type { IssueStatus } from '../issues.types'
import { formatIssueLabel } from '../issues.utils'
import { useProject } from '../projects.hooks'

const STATUS_ORDER: IssueStatus[] = [
  'backlog',
  'todo',
  'in_progress',
  'in_review',
  'done',
]

export function ProjectDetailPage() {
  const { workspaceId, projectId } = useParams<{
    workspaceId: string
    projectId: string
  }>()
  const projectQuery = useProject(projectId)
  const issuesQuery = useProjectIssues(projectId)
  const workspacesQuery = useWorkspaces()
  const { data: currentUser } = useCurrentUser()
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const project = projectQuery.data
  const issues = useMemo(() => issuesQuery.data ?? [], [issuesQuery.data])
  const role = workspacesQuery.data?.find((w) => w.id === workspaceId)?.role
  const canEdit = role === 'owner' || role === 'admin'
  const canDelete = role === 'owner'

  const statusCounts = useMemo(() => {
    const counts: Record<IssueStatus, number> = {
      backlog: 0,
      todo: 0,
      in_progress: 0,
      in_review: 0,
      done: 0,
    }
    for (const issue of issues) {
      counts[issue.status] = (counts[issue.status] ?? 0) + 1
    }
    return counts
  }, [issues])

  const completionPct =
    issues.length > 0 ? Math.round((statusCounts.done / issues.length) * 100) : 0

  const backLink = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
      <Link to={workspaceId ? `/workspaces/${workspaceId}` : '/workspaces'}>
        <ArrowLeft />
        Back to workspace
      </Link>
    </Button>
  )

  if (!workspaceId || !projectId) {
    return (
      <PageContainer>
        {backLink}
        <ErrorState message="Project not found." />
      </PageContainer>
    )
  }

  if (projectQuery.isLoading) {
    return (
      <PageContainer>
        {backLink}
        <LoadingState label="Loading project..." />
      </PageContainer>
    )
  }

  if (projectQuery.isError || !project) {
    return (
      <PageContainer>
        {backLink}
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

  return (
    <PageContainer>
      {backLink}

      <PageHeader
        leading={
          <div className="bg-secondary/10 text-secondary flex size-12 items-center justify-center rounded-md">
            <FolderKanban className="size-5" aria-hidden="true" />
          </div>
        }
        title={project.name}
        description={project.description || 'Project workspace overview'}
        badge={
          <Badge variant="outline" className="font-mono text-xs">
            {project.key}
          </Badge>
        }
        actions={
          <>
            <Button asChild size="sm">
              <Link
                to={`/workspaces/${workspaceId}/projects/${projectId}/issues`}
              >
                <KanbanSquare />
                Open Issue Board
              </Link>
            </Button>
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

      <Tabs defaultValue="overview" className="space-y-5">
        <TabsList variant="line" className="w-full justify-start border-b">
          <TabsTrigger value="overview">
            <FolderKanban />
            Overview
          </TabsTrigger>
          <TabsTrigger value="members">
            <Users />
            Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              {/* Issue Progress Card */}
              <Card className="py-0">
                <CardHeader className="border-b py-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">Issue progress</CardTitle>
                      <CardDescription>
                        Live distribution across workflow statuses
                      </CardDescription>
                    </div>
                    <Button asChild variant="ghost" size="sm">
                      <Link
                        to={`/workspaces/${workspaceId}/projects/${projectId}/issues`}
                      >
                        Go to board
                      </Link>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Completion ({statusCounts.done} of {issues.length} done)
                    </span>
                    <span className="font-semibold tabular-nums">
                      {completionPct}%
                    </span>
                  </div>
                  <Progress value={completionPct} />

                  <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-5">
                    {STATUS_ORDER.map((status) => (
                      <div
                        key={status}
                        className="border-border bg-surface-subtle/70 rounded-sm border px-3.5 py-3"
                      >
                        <p className="text-muted-foreground truncate text-[11px] font-medium">
                          {formatIssueLabel(status)}
                        </p>
                        <p className="text-foreground mt-1 text-xl font-semibold tabular-nums">
                          {issuesQuery.isLoading ? '—' : statusCounts[status]}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="py-0">
                <CardHeader className="border-b py-4">
                  <CardTitle className="text-base">About this project</CardTitle>
                </CardHeader>
                <CardContent className="p-5">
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
            </div>

            <Card className="h-fit py-0">
              <CardHeader className="border-b py-4">
                <CardTitle className="text-base">Project details</CardTitle>
              </CardHeader>
              <CardContent className="px-5 py-2">
                <DetailList>
                  <DetailRow icon={Hash} label="Key">
                    <span className="font-mono text-xs">{project.key}</span>
                  </DetailRow>
                  <DetailRow icon={KanbanSquare} label="Total issues">
                    <span className="tabular-nums">{issues.length}</span>
                  </DetailRow>
                  <DetailRow icon={CalendarDays} label="Created">
                    {format(new Date(project.createdAt), 'MMM d, yyyy')}
                  </DetailRow>
                  <DetailRow icon={Clock3} label="Updated">
                    {format(new Date(project.updatedAt), 'MMM d, yyyy')}
                  </DetailRow>
                </DetailList>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="members">
          <ProjectMembersCard
            projectId={project.id}
            workspaceId={workspaceId}
            workspaceRole={role}
            currentUserId={currentUser?.id}
          />
        </TabsContent>
      </Tabs>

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
        onDeleted={() =>
          navigate(`/workspaces/${workspaceId}`, { replace: true })
        }
      />
    </PageContainer>
  )
}
