import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { toApiError } from '@/lib/api-error'
import {
  createIssueCommentRequest,
  deleteIssueCommentRequest,
  getIssueCommentsRequest,
  updateIssueCommentRequest,
} from './comments.api'
import type { CreateCommentRequest, UpdateCommentRequest } from './comments.types'

export type CommentListParams = {
  search?: string
  sortBy?: 'createdAt' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export function useIssueComments(issueId: string | undefined, params: CommentListParams = { limit: 100, offset: 0, sortBy: 'createdAt', sortOrder: 'asc' }) {
  return useQuery({
    queryKey: [...queryKeys.issueComments(issueId ?? ''), params],
    queryFn: () => {
      if (!issueId) {
        throw new Error('Issue ID is required')
      }

      return getIssueCommentsRequest(issueId, params)
    },
    enabled: Boolean(issueId),
    retry: false,
    staleTime: 30_000,
  })
}

export function useCreateIssueComment(issueId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateCommentRequest) =>
      createIssueCommentRequest(issueId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.issueComments(issueId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.issue(issueId),
      })
      toast.success('Comment added successfully')
    },
    onError: (error) => {
      toast.error(toApiError(error).message)
    },
  })
}

export function useUpdateIssueComment(issueId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      commentId,
      payload,
    }: {
      commentId: string
      payload: UpdateCommentRequest
    }) => updateIssueCommentRequest(commentId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.issueComments(issueId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.issue(issueId),
      })
      toast.success('Comment updated successfully')
    },
    onError: (error) => {
      toast.error(toApiError(error).message)
    },
  })
}

export function useDeleteIssueComment(issueId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ commentId }: { commentId: string }) =>
      deleteIssueCommentRequest(commentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.issueComments(issueId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.issue(issueId),
      })
      toast.success('Comment deleted successfully')
    },
    onError: (error) => {
      toast.error(toApiError(error).message)
    },
  })
}
