import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { getDashboardSummaryRequest } from './dashboard.api'

export function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.dashboardSummary,
    queryFn: getDashboardSummaryRequest,
    staleTime: 30_000,
  })
}
