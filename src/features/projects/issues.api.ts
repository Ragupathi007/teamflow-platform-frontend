import { api } from '@/lib/axios'
import type { ApiMessageResponse, ApiSuccessResponse } from '@/types/api'
import type {
  CreateIssueRequest,
  GlobalIssue,
  Issue,
  IssueFilters,
  UpdateIssueRequest,
} from './issues.types'

function cleanFilters(filters: IssueFilters) {
  const params: Record<string, string | number> = {}
  if (filters.workspaceId && filters.workspaceId !== 'all') {
    params.workspaceId = filters.workspaceId
  }
  if (filters.projectId && filters.projectId !== 'all') {
    params.projectId = filters.projectId
  }
  if (filters.status && filters.status !== 'all') params.status = filters.status
  if (filters.type && filters.type !== 'all') params.type = filters.type
  if (filters.priority && filters.priority !== 'all') params.priority = filters.priority
  if (filters.assigneeId && filters.assigneeId !== 'all') params.assigneeId = filters.assigneeId
  if (filters.reporterId && filters.reporterId !== 'all') params.reporterId = filters.reporterId
  if (filters.search?.trim()) params.search = filters.search.trim()
  if (filters.sortBy) params.sortBy = filters.sortBy
  if (filters.sortOrder) params.sortOrder = filters.sortOrder
  if (typeof filters.limit === 'number') params.limit = filters.limit
  if (typeof filters.offset === 'number') params.offset = filters.offset
  return params
}

export async function getAllIssuesRequest(
  filters: IssueFilters = {},
): Promise<GlobalIssue[]> {
  const { data } = await api.get<ApiSuccessResponse<GlobalIssue[]>>('/issues', {
    params: cleanFilters(filters),
  })
  return data.data
}

export async function getProjectIssuesRequest(
  projectId: string,
  filters: IssueFilters = {},
): Promise<Issue[]> {
  const { data } = await api.get<ApiSuccessResponse<Issue[]>>(
    `/projects/${projectId}/issues`,
    { params: cleanFilters(filters) },
  )
  return data.data
}

export async function getIssueRequest(issueId: string): Promise<Issue> {
  const { data } = await api.get<ApiSuccessResponse<Issue>>(`/issues/${issueId}`)
  return data.data
}

export async function createIssueRequest(
  projectId: string,
  payload: CreateIssueRequest,
): Promise<Issue> {
  const { data } = await api.post<ApiSuccessResponse<Issue>>(
    `/projects/${projectId}/issues`,
    payload,
  )
  return data.data
}

export async function updateIssueRequest(
  issueId: string,
  payload: UpdateIssueRequest,
): Promise<Issue> {
  const { data } = await api.patch<ApiSuccessResponse<Issue>>(`/issues/${issueId}`, payload)
  return data.data
}

export async function deleteIssueRequest(issueId: string): Promise<ApiMessageResponse> {
  const { data } = await api.delete<ApiMessageResponse>(`/issues/${issueId}`)
  return data
}
