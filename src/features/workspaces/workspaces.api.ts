import { api } from '@/lib/axios'
import type {
  ApiMessageResponse,
  ApiSuccessResponse,
} from '@/types/api'
import type {
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  Workspace,
  WorkspaceWithRole,
} from './workspaces.types'

export type WorkspaceListParams = {
  search?: string
  sortBy?: 'createdAt' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export async function getWorkspacesRequest(
  params: WorkspaceListParams = {},
): Promise<WorkspaceWithRole[]> {
  const clean: Record<string, string | number> = {}
  if (params.search?.trim()) clean.search = params.search.trim()
  if (params.sortBy) clean.sortBy = params.sortBy
  if (params.sortOrder) clean.sortOrder = params.sortOrder
  if (typeof params.limit === 'number') clean.limit = params.limit
  if (typeof params.offset === 'number') clean.offset = params.offset
  const { data } = await api.get<ApiSuccessResponse<WorkspaceWithRole[]>>(
    '/workspaces',
    { params: clean },
  )

  return data.data
}

export async function getWorkspaceRequest(
  workspaceId: string,
): Promise<Workspace> {
  const { data } = await api.get<ApiSuccessResponse<Workspace>>(
    `/workspaces/${workspaceId}`,
  )

  return data.data
}

export async function createWorkspaceRequest(
  payload: CreateWorkspaceRequest,
): Promise<Workspace> {
  const { data } = await api.post<ApiSuccessResponse<Workspace>>(
    '/workspaces',
    payload,
  )

  return data.data
}

export async function updateWorkspaceRequest(
  workspaceId: string,
  payload: UpdateWorkspaceRequest,
): Promise<Workspace> {
  const { data } = await api.patch<ApiSuccessResponse<Workspace>>(
    `/workspaces/${workspaceId}`,
    payload,
  )

  return data.data
}

export async function deleteWorkspaceRequest(
  workspaceId: string,
): Promise<ApiMessageResponse> {
  const { data } = await api.delete<ApiMessageResponse>(
    `/workspaces/${workspaceId}`,
  )

  return data
}
