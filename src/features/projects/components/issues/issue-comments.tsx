import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Loader2, Pencil, Save, Trash2, X } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/common/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Textarea } from '@/components/ui/textarea'
import { getInitials } from '@/lib/initials'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { IssueCommentDeleteDialog } from './issue-comment-delete-dialog'
import { useCreateIssueComment, useDeleteIssueComment, useIssueComments, useUpdateIssueComment } from '../../comments.hooks'
import type { Comment } from '../../comments.types'
import type { Issue } from '../../issues.types'

interface IssueCommentsProps {
  issue: Issue
  canManage: boolean
}

export function IssueComments({ issue, canManage }: IssueCommentsProps) {
  const commentsQuery = useIssueComments(issue.id)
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

  const canEditComment = (comment: Comment) => canManage || comment.userId === currentUser?.id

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
      { onSuccess: () => { setEditingCommentId(null); setEditingDraft('') } },
    )
  }

  const handleDeleteConfirm = () => {
    if (!commentToDelete) return
    deleteMutation.mutate(
      { commentId: commentToDelete.id },
      { onSuccess: () => { setDeleteDialogOpen(false); setCommentToDelete(null) } },
    )
  }

  const openDeleteDialog = (comment: Comment) => {
    setCommentToDelete(comment)
    setDeleteDialogOpen(true)
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">Comments</CardTitle>
            <CardDescription>
              Discussion and feedback for {issue.title}.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        {commentsQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="size-8 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-40" />
                  <div className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : commentsQuery.isError ? (
          <ErrorState
            message={commentsQuery.error instanceof Error ? commentsQuery.error.message : 'Failed to load comments.'}
            onRetry={() => void commentsQuery.refetch()}
          />
        ) : comments.length === 0 ? (
          <EmptyState
            title="No comments yet"
            description="Start the discussion by adding the first comment."
          />
        ) : (
          <div className="space-y-5">
            {comments.map((comment) => {
              const isEditing = editingCommentId === comment.id
              const canEdit = canEditComment(comment)

              return (
                <div key={comment.id} className="flex items-start gap-3">
                  <Avatar className="size-8 shrink-0">
                    <AvatarFallback className="text-xs">{getInitials(comment.authorName)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-sm font-medium truncate">{comment.authorName}</span>
                        <span className="text-muted-foreground text-xs">
                          {' '}
                          · {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      {canEdit ? (
                        <div className="flex shrink-0 items-center gap-1">
                          {isEditing ? (
                            <Button variant="ghost" size="sm" onClick={() => handleCancelEdit()} disabled={updateMutation.isPending}>
                              <X />Cancel
                            </Button>
                          ) : (
                            <Button variant="ghost" size="sm" onClick={() => handleStartEdit(comment)} disabled={updateMutation.isPending}>
                              <Pencil />Edit
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => openDeleteDialog(comment)} disabled={deleteMutation.isPending}>
                            <Trash2 />Delete
                          </Button>
                        </div>
                      ) : null}
                    </div>

                    {isEditing ? (
                      <div className="mt-2 space-y-2">
                        <Textarea rows={3} value={editingDraft} onChange={(e) => setEditingDraft(e.target.value)} disabled={updateMutation.isPending} />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleSaveEdit(comment)} disabled={updateMutation.isPending || !editingDraft.trim()}>
                            {updateMutation.isPending ? <Loader2 className="animate-spin" /> : <Save />}Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={handleCancelEdit} disabled={updateMutation.isPending}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">{comment.content}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="space-y-2 border-t pt-4">
          <Textarea
            rows={3}
            placeholder="Add a comment..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={createMutation.isPending}
          />
          <div className="flex justify-end">
            <Button size="sm" onClick={handlePostComment} disabled={createMutation.isPending || !draft.trim()}>
              {createMutation.isPending ? <Loader2 className="animate-spin" /> : null}Post comment
            </Button>
          </div>
        </div>
      </CardContent>

      <IssueCommentDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        comment={commentToDelete}
        isPending={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </Card>
  )
}
