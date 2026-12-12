import { api } from '@/lib/axios'
import type { ApiMessageResponse, ApiSuccessResponse } from '@/types/api'
import type {
  AddProjectMemberRequest,
  ProjectMember,
  UpdateProjectMemberRequest,
} from './project-members.types'

export async function getProjectMembersRequest(
  projectId: string,
  params: { limit?: number; offset?: number } = {},
): Promise<ProjectMember[]> {
  const { data } = await api.get<ApiSuccessResponse<ProjectMember[]>>(
    `/projects/${projectId}/members`,
    { params },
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
