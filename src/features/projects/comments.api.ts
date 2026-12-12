import { api } from '@/lib/axios'
import type { ApiMessageResponse, ApiSuccessResponse } from '@/types/api'
import type { Comment, CreateCommentRequest, UpdateCommentRequest } from './comments.types'

export type CommentListParams = {
  search?: string
  sortBy?: 'createdAt' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export async function getIssueCommentsRequest(
  issueId: string,
  params: CommentListParams = {},
): Promise<Comment[]> {
  const clean: Record<string, string | number> = {}
  if (params.search?.trim()) clean.search = params.search.trim()
  if (params.sortBy) clean.sortBy = params.sortBy
  if (params.sortOrder) clean.sortOrder = params.sortOrder
  if (typeof params.limit === 'number') clean.limit = params.limit
  if (typeof params.offset === 'number') clean.offset = params.offset
  const { data } = await api.get<ApiSuccessResponse<Comment[]>>(
    `/issues/${issueId}/comments`,
    { params: clean },
  )

  return data.data
}

export async function createIssueCommentRequest(
  issueId: string,
  payload: CreateCommentRequest,
): Promise<Comment> {
  const { data } = await api.post<ApiSuccessResponse<Comment>>(
    `/issues/${issueId}/comments`,
    payload,
  )

  return data.data
}

export async function updateIssueCommentRequest(
  commentId: string,
  payload: UpdateCommentRequest,
): Promise<Comment> {
  const { data } = await api.patch<ApiSuccessResponse<Comment>>(
    `/comments/${commentId}`,
    payload,
  )

  return data.data
}

export async function deleteIssueCommentRequest(
  commentId: string,
): Promise<ApiMessageResponse> {
  const { data } = await api.delete<ApiMessageResponse>(
    `/comments/${commentId}`,
  )

  return data
}
