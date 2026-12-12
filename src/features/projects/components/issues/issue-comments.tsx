import { Fragment, useEffect, useMemo, useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import {
  Loader2,
  MessageSquare,
  Pencil,
  RotateCcw,
  Save,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { UserAvatar } from '@/components/common/user-avatar'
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
import { Textarea } from '@/components/ui/textarea'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { toApiError } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import {
  useCreateIssueComment,
  useDeleteIssueComment,
  useIssueComments,
  useUpdateIssueComment,
} from '../../comments.hooks'
import type { Comment } from '../../comments.types'
import type { Issue } from '../../issues.types'
import { IssueCommentDeleteDialog } from './issue-comment-delete-dialog'

interface IssueCommentsProps {
  issue: Issue
  canComment: boolean
}

function renderCommentWithMentions(content: string) {
  const parts = content.split(/(@[a-zA-Z0-9._-]+)/g)
  return parts.map((part, idx) =>
    part.startsWith('@') && part.length > 1 ? (
      <span
        key={idx}
        className="bg-primary/10 text-primary rounded px-1 py-0.5 font-medium"
      >
        {part}
      </span>
    ) : (
      <Fragment key={idx}>{part}</Fragment>
    ),
  )
}

export function IssueComments({ issue, canComment }: IssueCommentsProps) {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(search), 250)
    return () => window.clearTimeout(t)
  }, [search])

  const params = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      sortBy: 'createdAt' as const,
      sortOrder,
      limit: 100,
      offset: 0,
    }),
    [debouncedSearch, sortOrder],
  )
  const commentsQuery = useIssueComments(issue.id, params)
  const createMutation = useCreateIssueComment(issue.id)
  const updateMutation = useUpdateIssueComment(issue.id)
  const deleteMutation = useDeleteIssueComment(issue.id)

  const { data: currentUser } = useCurrentUser()
  const [draft, setDraft] = useState('')
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingDraft, setEditingDraft] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [commentToDelete, setCommentToDelete] = useState<Comment | null>(null)

  const comments = commentsQuery.data ?? []

  const isCommentAuthor = (comment: Comment) =>
    comment.userId === currentUser?.id

  const handlePostComment = () => {
    const content = draft.trim()
    if (!content || createMutation.isPending) return
    createMutation.mutate({ content }, { onSuccess: () => setDraft('') })
  }

  const handleStartEdit = (comment: Comment) => {
    setEditingCommentId(comment.id)
    setEditingDraft(comment.content)
  }

  const handleCancelEdit = () => {
    setEditingCommentId(null)
    setEditingDraft('')
  }

  const handleSaveEdit = (comment: Comment) => {
    const content = editingDraft.trim()
    if (!content) return
    updateMutation.mutate(
      { commentId: comment.id, payload: { content } },
      {
        onSuccess: () => {
          setEditingCommentId(null)
          setEditingDraft('')
        },
      },
    )
  }

  const handleDeleteConfirm = () => {
    if (!commentToDelete) return
    deleteMutation.mutate(
      { commentId: commentToDelete.id },
      {
        onSuccess: () => {
          setDeleteDialogOpen(false)
          setCommentToDelete(null)
        },
      },
    )
  }

  const openDeleteDialog = (comment: Comment) => {
    setCommentToDelete(comment)
    setDeleteDialogOpen(true)
  }

  return (
    <section aria-label="Comments" className="space-y-4">
      <div className="border-border flex flex-col gap-2.5 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
          <MessageSquare className="text-primary size-4" />
          Discussion
          <span className="bg-surface-subtle text-muted-foreground rounded-full px-2 py-0.5 text-xs font-medium tabular-nums">
            {comments.length}
          </span>
        </h3>
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-44">
            <Search
              className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search comments..."
              className="h-8 pl-8 text-xs"
            />
          </div>
          <Select
            value={sortOrder}
            onValueChange={(v) => setSortOrder(v as 'asc' | 'desc')}
          >
            <SelectTrigger className="h-8 w-[110px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">Oldest</SelectItem>
              <SelectItem value="desc">Newest</SelectItem>
            </SelectContent>
          </Select>
          {search || sortOrder !== 'asc' ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                setSearch('')
                setSortOrder('asc')
              }}
              aria-label="Reset comments filters"
            >
              <RotateCcw className="size-3.5" />
            </Button>
          ) : null}
        </div>
      </div>

      {commentsQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="flex items-start gap-3">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-12 w-full rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : commentsQuery.isError ? (
        <ErrorState
          message={toApiError(commentsQuery.error).message}
          onRetry={() => void commentsQuery.refetch()}
        />
      ) : comments.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={debouncedSearch ? 'No matching comments' : 'No comments yet'}
          description={
            debouncedSearch
              ? 'Try a different search term.'
              : canComment
                ? 'Start the conversation below. Use @name to mention teammates.'
                : 'No comments have been posted on this issue.'
          }
          className="py-8 shadow-none"
        />
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => {
            const isEditing = editingCommentId === comment.id
            const canEditOrDelete = isCommentAuthor(comment)

            return (
              <div
                key={comment.id}
                className={cn(
                  'border-border flex items-start gap-3 rounded-md border p-3.5 transition-colors',
                  canEditOrDelete
                    ? 'bg-primary/[0.025] border-primary/15'
                    : 'bg-surface-subtle/60',
                )}
              >
                <UserAvatar name={comment.authorName} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-baseline gap-2">
                      <span className="text-foreground truncate text-sm font-semibold">
                        {comment.authorName}
                      </span>
                      <span className="text-muted-foreground shrink-0 text-[11px] tabular-nums">
                        {formatDistanceToNow(new Date(comment.createdAt), {
                          addSuffix: true,
                        })}
                        {comment.updatedAt !== comment.createdAt
                          ? ' · edited'
                          : ''}
                      </span>
                    </div>

                    {canEditOrDelete ? (
                      <div className="flex shrink-0 items-center gap-0.5">
                        {isEditing ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={handleCancelEdit}
                            disabled={updateMutation.isPending}
                          >
                            <X className="size-3.5" />
                            Cancel
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => handleStartEdit(comment)}
                            disabled={updateMutation.isPending}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-error hover:text-error h-7 px-2 text-xs"
                          onClick={() => openDeleteDialog(comment)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </Button>
                      </div>
                    ) : null}
                  </div>

                  {isEditing ? (
                    <div className="mt-2 space-y-2">
                      <Textarea
                        rows={3}
                        value={editingDraft}
                        onChange={(e) => setEditingDraft(e.target.value)}
                        disabled={updateMutation.isPending}
                      />
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleSaveEdit(comment)}
                          disabled={
                            updateMutation.isPending || !editingDraft.trim()
                          }
                        >
                          {updateMutation.isPending ? (
                            <Loader2 className="animate-spin" />
                          ) : (
                            <Save />
                          )}
                          Save
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={handleCancelEdit}
                          disabled={updateMutation.isPending}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-foreground/90 mt-1.5 text-sm leading-relaxed whitespace-pre-wrap">
                      {renderCommentWithMentions(comment.content)}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {canComment ? (
        <div className="border-border bg-surface-subtle/50 space-y-2.5 rounded-md border p-3">
          <Textarea
            rows={3}
            placeholder="Write a comment... Use @name to mention a member (Ctrl+Enter to post)"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault()
                handlePostComment()
              }
            }}
            disabled={createMutation.isPending}
            className="bg-surface"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground text-[11px]">
              Press Ctrl+Enter to submit
            </span>
            <Button
              type="button"
              size="sm"
              onClick={handlePostComment}
              disabled={createMutation.isPending || !draft.trim()}
            >
              {createMutation.isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Send />
              )}
              Post comment
            </Button>
          </div>
        </div>
      ) : null}

      <IssueCommentDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        comment={commentToDelete}
        isPending={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  )
}
