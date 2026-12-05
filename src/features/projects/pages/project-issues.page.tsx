import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import { Plus, Search } from 'lucide-react'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useProject } from '../projects.hooks'
import { useProjectIssues } from '../issues.hooks'
import { useProjectMembers } from '../project-members.hooks'
import { IssueStatusBadge, IssuePriorityBadge, IssueTypeBadge } from '../components/issues/issue-badges'
import { formatIssueLabel } from '../issues.utils'
import { IssueCreateDialog } from '../components/issues/issue-create-dialog'
import { IssueDetailDialog } from '../components/issues/issue-detail-dialog'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import type { Issue, IssueFilters, IssuePriority, IssueStatus, IssueType } from '../issues.types'
import { toApiError } from '@/lib/api-error'

const STATUS_OPTIONS: IssueStatus[] = ['backlog', 'todo', 'in_progress', 'in_review', 'done']
const TYPE_OPTIONS: IssueType[] = ['task', 'bug', 'story', 'epic']
const PRIORITY_OPTIONS: IssuePriority[] = ['lowest', 'low', 'medium', 'high', 'highest']

export function ProjectIssuesPage() {
  const { workspaceId, projectId } = useParams<{ workspaceId: string; projectId: string }>()
  const projectQuery = useProject(projectId)
  const membersQuery = useProjectMembers(projectId)
  const workspacesQuery = useWorkspaces()
  const { data: currentUser } = useCurrentUser()
  const [filters, setFilters] = useState<IssueFilters>({ status: 'all', type: 'all', priority: 'all', assigneeId: 'all', search: '' })
  const [searchInput, setSearchInput] = useState('')
  const issuesQuery = useProjectIssues(projectId, { ...filters, search: searchInput })
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)

  const project = projectQuery.data
  const workspaceRole = workspacesQuery.data?.find((w) => w.id === workspaceId)?.role
  const members = membersQuery.data ?? []
  const myProjectRole = members.find((m) => m.userId === currentUser?.id)?.role

  const canManage = useMemo(() => {
    if (workspaceRole === 'owner' || workspaceRole === 'admin') return true
    return ['lead', 'admin', 'member'].includes(myProjectRole ?? '')
  }, [workspaceRole, myProjectRole])

  const canDelete = useMemo(() => {
    if (workspaceRole === 'owner' || workspaceRole === 'admin') return true
    return ['lead', 'admin'].includes(myProjectRole ?? '')
  }, [workspaceRole, myProjectRole])

  if (!workspaceId || !projectId) {
    return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><ErrorState message="Project not found." /></main>
  }

  if (projectQuery.isLoading) {
    return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><LoadingState label="Loading project..." /></main>
  }

  if (projectQuery.isError || !project) {
    return (
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        <ErrorState
          message={projectQuery.isError ? toApiError(projectQuery.error).message : 'Project not found.'}
          onRetry={() => void projectQuery.refetch()}
        />
      </main>
    )
  }

  const issues = issuesQuery.data ?? []
  const memberName = (id: string | null) => {
    if (!id) return 'Unassigned'
    const m = members.find((mm) => mm.userId === id)
    return m?.name ?? 'Unknown user'
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="mb-5 border-b pb-5">
        <div className="text-muted-foreground mb-3 flex items-center gap-2 text-sm">
          <Link to={`/workspaces/${workspaceId}`} className="hover:text-foreground hover:underline">Workspace</Link>
          <span>/</span>
          <Link to={`/workspaces/${workspaceId}/projects/${projectId}`} className="hover:text-foreground hover:underline">{project.name}</Link>
          <span>/</span>
          <span className="text-foreground">Issues</span>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Issues</h1>
            <p className="text-muted-foreground mt-1 text-sm">Track, filter, and update work for {project.key}.</p>
          </div>
          {canManage ? <Button onClick={() => setCreateOpen(true)}><Plus className="size-4" />Create issue</Button> : null}
        </div>
      </div>

      <Card>
        <CardHeader className="border-b pb-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <CardTitle className="text-base">All issues</CardTitle>
              <CardDescription>Filter by status, type, priority, assignee, or title.</CardDescription>
            </div>
            <div className="relative w-full lg:max-w-xs">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search issues" className="pl-9" />
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Select value={filters.status ?? 'all'} onValueChange={(v) => setFilters((f) => ({ ...f, status: v as IssueStatus | 'all' }))}>
              <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUS_OPTIONS.map((s) => <SelectItem key={s} value={s}>{formatIssueLabel(s)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.type ?? 'all'} onValueChange={(v) => setFilters((f) => ({ ...f, type: v as IssueType | 'all' }))}>
              <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {TYPE_OPTIONS.map((s) => <SelectItem key={s} value={s}>{formatIssueLabel(s)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.priority ?? 'all'} onValueChange={(v) => setFilters((f) => ({ ...f, priority: v as IssuePriority | 'all' }))}>
              <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All priorities</SelectItem>
                {PRIORITY_OPTIONS.map((s) => <SelectItem key={s} value={s}>{formatIssueLabel(s)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.assigneeId ?? 'all'} onValueChange={(v) => setFilters((f) => ({ ...f, assigneeId: v }))}>
              <SelectTrigger><SelectValue placeholder="Assignee" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All assignees</SelectItem>
                {members.map((m) => <SelectItem key={m.userId} value={m.userId}>{m.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {issuesQuery.isLoading ? (
            <div className="p-6"><LoadingState label="Loading issues..." /></div>
          ) : issuesQuery.isError ? (
            <div className="p-6"><ErrorState message={toApiError(issuesQuery.error).message} onRetry={() => void issuesQuery.refetch()} /></div>
          ) : issues.length === 0 ? (
            <div className="p-10 text-center">
              <div className="mx-auto max-w-md">
                <h3 className="text-base font-medium">No issues found</h3>
                <p className="text-muted-foreground mt-1 text-sm">Create an issue or adjust filters to see results.</p>
                {canManage ? <Button className="mt-4" onClick={() => setCreateOpen(true)}><Plus />Create issue</Button> : null}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead className="bg-muted/30 text-muted-foreground border-b">
                  <tr className="text-left">
                    <th className="px-4 py-3 font-medium">Key</th>
                    <th className="px-4 py-3 font-medium">Summary</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Assignee</th>
                    <th className="px-4 py-3 font-medium">Reporter</th>
                    <th className="px-4 py-3 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue: Issue) => (
                    <tr key={issue.id} className="hover:bg-muted/20 cursor-pointer border-b last:border-0" onClick={() => setSelectedIssueId(issue.id)}>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{project.key}-{issue.issueNumber}</td>
                      <td className="px-4 py-3 font-medium text-foreground">{issue.title}</td>
                      <td className="px-4 py-3"><IssueTypeBadge type={issue.type} /></td>
                      <td className="px-4 py-3"><IssueStatusBadge status={issue.status} /></td>
                      <td className="px-4 py-3"><IssuePriorityBadge priority={issue.priority} /></td>
                      <td className="px-4 py-3 text-muted-foreground">{memberName(issue.assigneeId)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{memberName(issue.reporterId)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{format(new Date(issue.createdAt), 'MMM d, yyyy')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <IssueCreateDialog open={createOpen} onOpenChange={setCreateOpen} projectId={projectId} members={members} />
      <IssueDetailDialog
        open={Boolean(selectedIssueId)}
        onOpenChange={(open) => { if (!open) setSelectedIssueId(null) }}
        issueId={selectedIssueId}
        projectId={projectId}
        projectKey={project.key}
        members={members}
        canManage={canManage}
        canDelete={canDelete}
      />
    </main>
  )
}
