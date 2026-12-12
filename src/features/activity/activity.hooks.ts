import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { getActivityLogsRequest } from './activity.api'
import type { ListActivityParams } from './activity.types'

export function useActivityLogs(params: ListActivityParams = {}) {
  return useQuery({
    queryKey: queryKeys.activity(params as Record<string, unknown>),
    queryFn: () => getActivityLogsRequest(params),
    staleTime: 20_000,
  })
}
