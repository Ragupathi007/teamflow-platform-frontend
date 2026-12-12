import { useMemo, useState } from 'react'
import { format, formatDistanceToNow } from 'date-fns'
import {
  Activity,
  CalendarDays,
  Clock3,
  FolderKanban,
  Loader2,
  Save,
  Trash2,
  UserRound,
} from 'lucide-react'
import { ConfirmDeleteDialog } from '@/components/common/confirm-delete-dialog'
import { DetailList, DetailRow } from '@/components/common/detail-list'
import { FormAlert } from '@/components/common/form-alert'
import { SearchableUserSelect } from '@/components/common/searchable-user-select'
import { UserAvatar } from '@/components/common/user-avatar'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { useActivityLogs } from '@/features/activity/activity.hooks'
import { toApiError } from '@/lib/api-error'
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  ISSUE_TYPES,
} from '../../issues.constants'
import { useDeleteIssue, useIssue, useUpdateIssue } from '../../issues.hooks'
import type {
  Issue,
  IssuePriority,
  IssueStatus,
  IssueType,
  UpdateIssueRequest,
} from '../../issues.types'
import { formatIssueLabel } from '../../issues.utils'
import type { ProjectMember } from '../../project-members.types'
import {
  IssuePriorityBadge,
  IssueStatusBadge,
  IssueTypeBadge,
} from './issue-badges'
import { IssueComments } from './issue-comments'

interface IssueDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  issueId: string | null
  projectId: string
  projectKey: string
  projectName?: string
  members: ProjectMember[]
  canManage: boolean
  canDelete: boolean
}

function IssueActivityHistory({
  issueId,
  projectId,
  issueKey,
}: {
  issueId: string
  projectId: string
  issueKey: string
}) {
  const activityQuery = useActivityLogs({
    projectId,
    limit: 40,
    offset: 0,
  })

  const issueActivities = useMemo(() => {
    const all = activityQuery.data ?? []
    return all
      .filter(
        (item) =>
          item.entityId === issueId ||
          item.metadata?.issueKey === issueKey,
      )
      .slice(0, 8)
  }, [activityQuery.data, issueId, issueKey])

  return (
    <section aria-label="Activity history" className="border-border space-y-3 border-t pt-5">
      <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
        <Activity className="text-secondary size-4" />
        Activity history
      </h3>

      {activityQuery.isLoading ? (
        <p className="text-muted-foreground text-xs">Loading activity...</p>
      ) : issueActivities.length === 0 ? (
        <p className="text-muted-foreground text-xs">
          No recorded activity for this issue yet.
        </p>
      ) : (
        <div className="space-y-2.5">
          {issueActivities.map((act) => (
            <div
              key={act.id}
              className="border-border bg-surface-subtle/60 flex items-start gap-2.5 rounded-sm border px-3 py-2 text-xs"
            >
              <UserAvatar name={act.actorName} size="xs" className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <span className="text-foreground font-semibold">
                  {act.actorName}
                </span>{' '}
                <span className="text-muted-foreground">
                  {act.action.replace(/_/g, ' ').toLowerCase()}
                </span>
                <p className="text-muted-foreground/80 mt-0.5 text-[11px] tabular-nums">
                  {formatDistanceToNow(new Date(act.createdAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function IssueDetailContent({
  issue,
  projectId,
  projectKey,
  projectName,
  members,
  canManage,
  canDelete,
  onClose,
}: {
  issue: Issue
  projectId: string
  projectKey: string
  projectName?: string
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
  const [deleteOpen, setDeleteOpen] = useState(false)

  const memberOptions = useMemo(
    () =>
      members.map((m) => ({
        id: m.userId,
        name: m.name,
        email: m.email,
        meta: m.role,
      })),
    [members],
  )

  const memberName = (id: string | null) => {
    if (!id) return 'Unassigned'
    return members.find((m) => m.userId === id)?.name ?? 'Project member'
  }

  const saveField = async (payload: UpdateIssueRequest) => {
    try {
      setError(null)
      await updateMutation.mutateAsync(payload)
    } catch (e) {
      setError(toApiError(e).message)
    }
  }

  const handleDelete = async () => {
    if (deleteMutation.isPending) return
    try {
      setError(null)
      await deleteMutation.mutateAsync(issue.id)
      setDeleteOpen(false)
      onClose()
    } catch (e) {
      setError(toApiError(e).message)
    }
  }

  const titleDirty = title.trim().length > 0 && title.trim() !== issue.title
  const descDirty =
    (description.trim() || null) !== (issue.description ?? null)
  const issueKey = `${projectKey}-${issue.issueNumber}`

  return (
    <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_256px]">
      {/* Main Column */}
      <div className="min-w-0 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="detail-issue-title">Title</Label>
          <div className="flex gap-2">
            <Input
              id="detail-issue-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!canManage || updateMutation.isPending}
              className="font-medium"
            />
            {canManage && titleDirty ? (
              <Button
                type="button"
                size="sm"
                onClick={() => void saveField({ title: title.trim() })}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Save />
                )}
                Save
              </Button>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="detail-issue-desc">Description</Label>
          <Textarea
            id="detail-issue-desc"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={!canManage || updateMutation.isPending}
            placeholder="Add a detailed description..."
          />
          {canManage && descDirty ? (
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDescription(issue.description ?? '')}
                disabled={updateMutation.isPending}
              >
                Reset
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  void saveField({ description: description.trim() || null })
                }
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Save />
                )}
                Save description
              </Button>
            </div>
          ) : null}
        </div>

        <FormAlert message={error} />

        <IssueComments issue={issue} canComment={canManage} />

        <IssueActivityHistory
          issueId={issue.id}
          projectId={projectId}
          issueKey={issueKey}
        />
      </div>

      {/* Properties Sidebar */}
      <aside className="border-border bg-surface-subtle/80 h-fit space-y-4 rounded-md border p-4">
        <div className="space-y-1.5">
          <Label className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
            Status
          </Label>
          {canManage ? (
            <Select
              value={issue.status}
              onValueChange={(v) =>
                void saveField({ status: v as IssueStatus })
              }
              disabled={updateMutation.isPending}
            >
              <SelectTrigger className="bg-surface h-8.5 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ISSUE_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {formatIssueLabel(s)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div>
              <IssueStatusBadge status={issue.status} />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
            Type
          </Label>
          {canManage ? (
            <Select
              value={issue.type}
              onValueChange={(v) => void saveField({ type: v as IssueType })}
              disabled={updateMutation.isPending}
            >
              <SelectTrigger className="bg-surface h-8.5 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ISSUE_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {formatIssueLabel(t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div>
              <IssueTypeBadge type={issue.type} />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
            Priority
          </Label>
          {canManage ? (
            <Select
              value={issue.priority}
              onValueChange={(v) =>
                void saveField({ priority: v as IssuePriority })
              }
              disabled={updateMutation.isPending}
            >
              <SelectTrigger className="bg-surface h-8.5 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ISSUE_PRIORITIES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {formatIssueLabel(p)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div>
              <IssuePriorityBadge priority={issue.priority} />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
            Assignee
          </Label>
          {canManage ? (
            <SearchableUserSelect
              id="detail-issue-assignee"
              options={memberOptions}
              value={issue.assigneeId ?? ''}
              onChange={(userId) =>
                void saveField({ assigneeId: userId ? userId : null })
              }
              allowUnassigned
              disabled={updateMutation.isPending}
              placeholder="Unassigned"
              searchPlaceholder="Search members..."
            />
          ) : (
            <div className="flex items-center gap-2 text-sm">
              {issue.assigneeId ? (
                <>
                  <UserAvatar name={memberName(issue.assigneeId)} size="xs" />
                  <span>{memberName(issue.assigneeId)}</span>
                </>
              ) : (
                <span className="text-muted-foreground">Unassigned</span>
              )}
            </div>
          )}
        </div>

        <div className="border-border border-t pt-2">
          <DetailList>
            {projectName ? (
              <DetailRow
                icon={FolderKanban}
                label="Project"
                className="py-2 text-xs"
              >
                <span className="truncate">{projectName}</span>
              </DetailRow>
            ) : null}
            <DetailRow icon={UserRound} label="Reporter" className="py-2 text-xs">
              {memberName(issue.reporterId)}
            </DetailRow>
            <DetailRow icon={CalendarDays} label="Created" className="py-2 text-xs">
              <span className="tabular-nums">
                {format(new Date(issue.createdAt), 'MMM d, yyyy')}
              </span>
            </DetailRow>
            <DetailRow icon={Clock3} label="Updated" className="py-2 text-xs">
              <span className="tabular-nums">
                {format(new Date(issue.updatedAt), 'MMM d, yyyy')}
              </span>
            </DetailRow>
          </DetailList>
        </div>

        {canDelete ? (
          <div className="border-border border-t pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-error hover:text-error w-full"
              onClick={() => setDeleteOpen(true)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Trash2 />
              )}
              Delete issue
            </Button>
          </div>
        ) : null}
      </aside>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={(nextOpen) => {
          if (!deleteMutation.isPending) {
            setDeleteOpen(nextOpen)
          }
        }}
        title={`Delete ${issueKey}?`}
        description="This permanently deletes the issue and all of its comments. This action cannot be undone."
        confirmLabel="Delete issue"
        isPending={deleteMutation.isPending}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}

export function IssueDetailDialog({
  open,
  onOpenChange,
  issueId,
  projectId,
  projectKey,
  projectName,
  members,
  canManage,
  canDelete,
}: IssueDetailDialogProps) {
  const issueQuery = useIssue(open ? (issueId ?? undefined) : undefined)
  const issue = issueQuery.data

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl"
      >
        <SheetHeader className="border-border bg-surface-subtle/60 shrink-0 border-b px-6 py-4 pr-12">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              {issue ? `${projectKey}-${issue.issueNumber}` : 'Issue'}
            </Badge>
            {projectName ? (
              <Badge variant="neutral">{projectName}</Badge>
            ) : null}
            {issue ? <IssueTypeBadge type={issue.type} /> : null}
            {issue ? <IssueStatusBadge status={issue.status} /> : null}
          </div>
          <SheetTitle className="mt-1.5 text-lg leading-snug">
            {issue ? issue.title : 'Issue details'}
          </SheetTitle>
          <SheetDescription className="text-xs">
            Inspect properties, update status, collaborate in comments, and view history.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {issueQuery.isLoading ? (
            <LoadingState label="Loading issue..." />
          ) : issueQuery.isError ? (
            <div className="p-6">
              <ErrorState
                message={toApiError(issueQuery.error).message}
                onRetry={() => void issueQuery.refetch()}
              />
            </div>
          ) : issue ? (
            <IssueDetailContent
              key={`${issue.id}-${issue.updatedAt}`}
              issue={issue}
              projectId={projectId}
              projectKey={projectKey}
              projectName={projectName}
              members={members}
              canManage={canManage}
              canDelete={canDelete}
              onClose={() => onOpenChange(false)}
            />
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
