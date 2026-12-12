import { api } from '@/lib/axios'
import type { ApiMessageResponse, ApiSuccessResponse } from '@/types/api'
import type { Comment, CreateCommentRequest, UpdateCommentRequest } from './comments.types'

export async function getIssueCommentsRequest(
  issueId: string,
  params: { limit?: number; offset?: number } = {},
): Promise<Comment[]> {
  const { data } = await api.get<ApiSuccessResponse<Comment[]>>(
    `/issues/${issueId}/comments`,
    { params },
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
