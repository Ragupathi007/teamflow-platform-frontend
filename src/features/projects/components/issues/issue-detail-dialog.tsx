import { useState } from 'react'
import { format } from 'date-fns'
import { Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { toApiError } from '@/lib/api-error'
import { useDeleteIssue, useIssue, useUpdateIssue } from '../../issues.hooks'
import type { ProjectMember } from '../../project-members.types'
import { IssuePriorityBadge, IssueStatusBadge, IssueTypeBadge } from './issue-badges'
import type { Issue } from '../../issues.types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  issueId: string | null
  projectId: string
  projectKey: string
  members: ProjectMember[]
  canManage: boolean
  canDelete: boolean
}

function IssueDetailForm({
  issue,
  projectId,
  projectKey: _projectKey,
  members,
  canManage,
  canDelete,
  onClose,
}: {
  issue: Issue
  projectId: string
  projectKey: string
  members: ProjectMember[]
  canManage: boolean
  canDelete: boolean
  onClose: () => void
}) {
  const updateMutation = useUpdateIssue(projectId, issue.id)
  const deleteMutation = useDeleteIssue(projectId)
  const [title, setTitle] = useState(issue.title)
  const [description, setDescription] = useState(issue.description ?? '')
  const [error, setError] = useState<string | null>(null)

  const memberName = (id: string | null) => {
    if (!id) return 'Unassigned'
    return members.find((m) => m.userId === id)?.name ?? 'Unknown user'
  }

  const saveField = async (payload: Record<string, unknown>) => {
    try {
      setError(null)
      await updateMutation.mutateAsync(payload as any)
    } catch (e) {
      setError(toApiError(e).message)
    }
  }

  const onDelete = async () => {
    if (!window.confirm('Delete this issue permanently?')) return
    try {
      await deleteMutation.mutateAsync(issue.id)
      onClose()
    } catch (e) {
      setError(toApiError(e).message)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Summary</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} disabled={!canManage || updateMutation.isPending} />
          {canManage ? (
            <Button variant="outline" size="sm" onClick={() => saveField({ title: title.trim() })} disabled={updateMutation.isPending || !title.trim() || title.trim() === issue.title}>
              Save title
            </Button>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label>Description</Label>
          <Textarea rows={8} value={description} onChange={(e) => setDescription(e.target.value)} disabled={!canManage || updateMutation.isPending} placeholder="Add a description..." />
          {canManage ? (
            <Button variant="outline" size="sm" onClick={() => saveField({ description: description.trim() || null })} disabled={updateMutation.isPending || (description.trim() || null) === (issue.description ?? null)}>
              Save description
            </Button>
          ) : null}
        </div>
        {error ? <p className="text-destructive text-sm">{error}</p> : null}
      </div>

      <div className="space-y-4 rounded-lg border p-4">
        <div>
          <div className="text-muted-foreground mb-2 text-xs font-medium uppercase tracking-wide">Status</div>
          {canManage ? (
            <Select value={issue.status} onValueChange={(v) => void saveField({ status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {['backlog', 'todo', 'in_progress', 'in_review', 'done'].map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
              </SelectContent>
            </Select>
          ) : <IssueStatusBadge status={issue.status} />}
        </div>
        <div>
          <div className="text-muted-foreground mb-2 text-xs font-medium uppercase tracking-wide">Type</div>
          {canManage ? (
            <Select value={issue.type} onValueChange={(v) => void saveField({ type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {['task', 'bug', 'story', 'epic'].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          ) : <IssueTypeBadge type={issue.type} />}
        </div>
        <div>
          <div className="text-muted-foreground mb-2 text-xs font-medium uppercase tracking-wide">Priority</div>
          {canManage ? (
            <Select value={issue.priority} onValueChange={(v) => void saveField({ priority: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {['lowest', 'low', 'medium', 'high', 'highest'].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          ) : <IssuePriorityBadge priority={issue.priority} />}
        </div>
        <div>
          <div className="text-muted-foreground mb-2 text-xs font-medium uppercase tracking-wide">Assignee</div>
          {canManage ? (
            <Select value={issue.assigneeId ?? 'unassigned'} onValueChange={(v) => void saveField({ assigneeId: v === 'unassigned' ? null : v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {members.map((m) => <SelectItem key={m.userId} value={m.userId}>{m.name}</SelectItem>)}
              </SelectContent>
            </Select>
          ) : <div className="text-sm">{memberName(issue.assigneeId)}</div>}
        </div>
        <div className="text-sm"><div className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Reporter</div><div className="mt-1">{memberName(issue.reporterId)}</div></div>
        <div className="text-sm"><div className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Created</div><div className="mt-1">{format(new Date(issue.createdAt), 'MMM d, yyyy HH:mm')}</div></div>
        <div className="text-sm"><div className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Updated</div><div className="mt-1">{format(new Date(issue.updatedAt), 'MMM d, yyyy HH:mm')}</div></div>
        {canDelete ? (
          <Button variant="outline" className="text-destructive hover:text-destructive w-full" onClick={onDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? <Loader2 className="animate-spin" /> : <Trash2 />}Delete issue
          </Button>
        ) : null}
      </div>
    </div>
  )
}

export function IssueDetailDialog({ open, onOpenChange, issueId, projectId, projectKey, members, canManage, canDelete }: Props) {
  const issueQuery = useIssue(open ? issueId ?? undefined : undefined)
  const issue = issueQuery.data

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{issue ? `${projectKey}-${issue.issueNumber}` : 'Issue'}</DialogTitle>
          <DialogDescription>View and update issue details. Comments and attachments are planned next.</DialogDescription>
        </DialogHeader>

        {issueQuery.isLoading ? <LoadingState label="Loading issue..." /> : null}
        {issueQuery.isError ? <ErrorState message={toApiError(issueQuery.error).message} onRetry={() => void issueQuery.refetch()} /> : null}
        {issue ? (
          <IssueDetailForm
            key={issue.id}
            issue={issue}
            projectId={projectId}
            projectKey={projectKey}
            members={members}
            canManage={canManage}
            canDelete={canDelete}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
