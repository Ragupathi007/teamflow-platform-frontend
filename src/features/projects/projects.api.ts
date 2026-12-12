import { api } from '@/lib/axios'
import type { ApiMessageResponse, ApiSuccessResponse } from '@/types/api'
import type {
  CreateProjectRequest,
  Project,
  UpdateProjectRequest,
} from './projects.types'

export async function getWorkspaceProjectsRequest(
  workspaceId: string,
  params: { limit?: number; offset?: number } = {},
): Promise<Project[]> {
  const { data } = await api.get<ApiSuccessResponse<Project[]>>(
    `/workspaces/${workspaceId}/projects`,
    { params },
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
