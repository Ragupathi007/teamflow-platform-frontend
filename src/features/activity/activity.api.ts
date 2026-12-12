import { api } from '@/lib/axios'
import type { ApiSuccessResponse } from '@/types/api'
import type { ActivityLogItem, ListActivityParams } from './activity.types'

export async function getActivityLogsRequest(
  params: ListActivityParams = {},
): Promise<ActivityLogItem[]> {
  const clean: Record<string, string | number> = {}
  if (params.workspaceId && params.workspaceId !== 'all') {
    clean.workspaceId = params.workspaceId
  }
  if (params.projectId && params.projectId !== 'all') {
    clean.projectId = params.projectId
  }
  if (params.entityType && params.entityType !== 'all') {
    clean.entityType = params.entityType
  }
  if (typeof params.limit === 'number') clean.limit = params.limit
  if (typeof params.offset === 'number') clean.offset = params.offset

  const { data } = await api.get<ApiSuccessResponse<ActivityLogItem[]>>(
    '/activity',
    { params: clean },
  )
  return data.data
}
