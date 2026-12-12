import { api } from '@/lib/axios'
import type { ApiMessageResponse, ApiSuccessResponse } from '@/types/api'
import type {
  AddProjectMemberRequest,
  ProjectMember,
  UpdateProjectMemberRequest,
} from './project-members.types'

export type ProjectMemberListParams = {
  search?: string
  role?: ProjectMember['role']
  sortBy?: 'joinedAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export async function getProjectMembersRequest(
  projectId: string,
  params: ProjectMemberListParams = {},
): Promise<ProjectMember[]> {
  const clean: Record<string, string | number> = {}
  if (params.search?.trim()) clean.search = params.search.trim()
  if (params.role) clean.role = params.role
  if (params.sortBy) clean.sortBy = params.sortBy
  if (params.sortOrder) clean.sortOrder = params.sortOrder
  if (typeof params.limit === 'number') clean.limit = params.limit
  if (typeof params.offset === 'number') clean.offset = params.offset
  const { data } = await api.get<ApiSuccessResponse<ProjectMember[]>>(
    `/projects/${projectId}/members`,
    { params: clean },
  )
  return data.data
}

export async function addProjectMemberRequest(
  projectId: string,
  payload: AddProjectMemberRequest,
): Promise<ProjectMember> {
  const { data } = await api.post<ApiSuccessResponse<ProjectMember>>(
    `/projects/${projectId}/members`,
    payload,
  )
  return data.data
}

export async function updateProjectMemberRequest(
  projectId: string,
  memberId: string,
  payload: UpdateProjectMemberRequest,
): Promise<ProjectMember> {
  const { data } = await api.patch<ApiSuccessResponse<ProjectMember>>(
    `/projects/${projectId}/members/${memberId}`,
    payload,
  )
  return data.data
}

export async function removeProjectMemberRequest(
  projectId: string,
  memberId: string,
): Promise<ApiMessageResponse> {
  const { data } = await api.delete<ApiMessageResponse>(
    `/projects/${projectId}/members/${memberId}`,
  )
  return data
}
