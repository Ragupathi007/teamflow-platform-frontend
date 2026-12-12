import { api } from '@/lib/axios'
import type {
  ApiMessageResponse,
  ApiSuccessResponse,
} from '@/types/api'
import type {
  AddWorkspaceMemberRequest,
  UpdateWorkspaceMemberRequest,
  WorkspaceMember,
} from './workspace-members.types'

export type WorkspaceMemberListParams = {
  search?: string
  role?: 'owner' | 'admin' | 'member'
  sortBy?: 'joinedAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export async function getWorkspaceMembersRequest(
  workspaceId: string,
  params: WorkspaceMemberListParams = {},
): Promise<WorkspaceMember[]> {
  const clean: Record<string, string | number> = {}
  if (params.search?.trim()) clean.search = params.search.trim()
  if (params.role) clean.role = params.role
  if (params.sortBy) clean.sortBy = params.sortBy
  if (params.sortOrder) clean.sortOrder = params.sortOrder
  if (typeof params.limit === 'number') clean.limit = params.limit
  if (typeof params.offset === 'number') clean.offset = params.offset
  const { data } = await api.get<ApiSuccessResponse<WorkspaceMember[]>>(
    `/workspaces/${workspaceId}/members`,
    { params: clean },
  )

  return data.data
}

export async function getWorkspaceMemberRequest(
  workspaceId: string,
  memberId: string,
): Promise<WorkspaceMember> {
  const { data } = await api.get<ApiSuccessResponse<WorkspaceMember>>(
    `/workspaces/${workspaceId}/members/${memberId}`,
  )

  return data.data
}

export async function addWorkspaceMemberRequest(
  workspaceId: string,
  payload: AddWorkspaceMemberRequest,
): Promise<WorkspaceMember> {
  const { data } = await api.post<ApiSuccessResponse<WorkspaceMember>>(
    `/workspaces/${workspaceId}/members`,
    payload,
  )

  return data.data
}

export async function updateWorkspaceMemberRequest(
  workspaceId: string,
  memberId: string,
  payload: UpdateWorkspaceMemberRequest,
): Promise<WorkspaceMember> {
  const { data } = await api.patch<ApiSuccessResponse<WorkspaceMember>>(
    `/workspaces/${workspaceId}/members/${memberId}`,
    payload,
  )

  return data.data
}

export async function removeWorkspaceMemberRequest(
  workspaceId: string,
  memberId: string,
): Promise<ApiMessageResponse> {
  const { data } = await api.delete<ApiMessageResponse>(
    `/workspaces/${workspaceId}/members/${memberId}`,
  )

  return data
}
