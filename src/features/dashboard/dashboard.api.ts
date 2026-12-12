import { api } from '@/lib/axios'
import type { ApiSuccessResponse } from '@/types/api'
import type { DashboardSummary } from './dashboard.types'

export async function getDashboardSummaryRequest(): Promise<DashboardSummary> {
  const { data } = await api.get<ApiSuccessResponse<DashboardSummary>>(
    '/dashboard/summary',
  )
  return data.data
}
