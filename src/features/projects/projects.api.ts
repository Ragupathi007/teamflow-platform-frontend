import { api } from '@/lib/axios'
import type { ApiMessageResponse, ApiSuccessResponse } from '@/types/api'
import type {
  CreateProjectRequest,
  Project,
  UpdateProjectRequest,
} from './projects.types'

export type ProjectListParams = {
  workspaceId?: string
  search?: string
  sortBy?: 'createdAt' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export async function getAllProjectsRequest(
  params: ProjectListParams = {},
): Promise<Project[]> {
  const clean: Record<string, string | number> = {}
  if (params.workspaceId && params.workspaceId !== 'all') {
    clean.workspaceId = params.workspaceId
  }
  if (params.search?.trim()) clean.search = params.search.trim()
  if (params.sortBy) clean.sortBy = params.sortBy
  if (params.sortOrder) clean.sortOrder = params.sortOrder
  if (typeof params.limit === 'number') clean.limit = params.limit
  if (typeof params.offset === 'number') clean.offset = params.offset

  const { data } = await api.get<ApiSuccessResponse<Project[]>>('/projects', {
    params: clean,
  })

  return data.data
}

export async function getWorkspaceProjectsRequest(
  workspaceId: string,
  params: ProjectListParams = {},
): Promise<Project[]> {
  const clean: Record<string, string | number> = {}
  if (params.search?.trim()) clean.search = params.search.trim()
  if (params.sortBy) clean.sortBy = params.sortBy
  if (params.sortOrder) clean.sortOrder = params.sortOrder
  if (typeof params.limit === 'number') clean.limit = params.limit
  if (typeof params.offset === 'number') clean.offset = params.offset
  const { data } = await api.get<ApiSuccessResponse<Project[]>>(
    `/workspaces/${workspaceId}/projects`,
    { params: clean },
  )

  return data.data
}

export async function getProjectRequest(projectId: string): Promise<Project> {
  const { data } = await api.get<ApiSuccessResponse<Project>>(
    `/projects/${projectId}`,
  )

  return data.data
}

export async function createProjectRequest(
  workspaceId: string,
  payload: CreateProjectRequest,
): Promise<Project> {
  const { data } = await api.post<ApiSuccessResponse<Project>>(
    `/workspaces/${workspaceId}/projects`,
    payload,
  )

  return data.data
}

export async function updateProjectRequest(
  projectId: string,
  payload: UpdateProjectRequest,
): Promise<Project> {
  const { data } = await api.patch<ApiSuccessResponse<Project>>(
    `/projects/${projectId}`,
    payload,
  )

  return data.data
}

export async function deleteProjectRequest(
  projectId: string,
): Promise<ApiMessageResponse> {
  const { data } = await api.delete<ApiMessageResponse>(`/projects/${projectId}`)

  return data
}
