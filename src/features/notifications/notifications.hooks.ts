import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAppSelector } from '@/app/hooks'
import { selectAuthToken } from '@/features/auth/auth.selectors'
import { toApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import {
  deleteNotificationRequest,
  getNotificationsRequest,
  getUnreadNotificationCountRequest,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
} from './notifications.api'
import type { ListNotificationsParams } from './notifications.types'

export function useNotifications(params: ListNotificationsParams = {}) {
  const token = useAppSelector(selectAuthToken)

  return useQuery({
    queryKey: queryKeys.notifications(params as Record<string, unknown>),
    queryFn: () => getNotificationsRequest(params),
    enabled: Boolean(token),
    staleTime: 15_000,
  })
}

export function useUnreadNotificationCount() {
  const token = useAppSelector(selectAuthToken)

  return useQuery({
    queryKey: queryKeys.notificationUnreadCount,
    queryFn: getUnreadNotificationCountRequest,
    enabled: Boolean(token),
    staleTime: 15_000,
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId: string) =>
      markNotificationReadRequest(notificationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notificationUnreadCount,
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboardSummary,
      })
    },
    onError: (error) => {
      toast.error(toApiError(error).message)
    },
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markAllNotificationsReadRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notificationUnreadCount,
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboardSummary,
      })
      toast.success('All notifications marked as read')
    },
    onError: (error) => {
      toast.error(toApiError(error).message)
    },
  })
}

export function useDeleteNotification() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId: string) =>
      deleteNotificationRequest(notificationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notificationUnreadCount,
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboardSummary,
      })
    },
    onError: (error) => {
      toast.error(toApiError(error).message)
    },
  })
}
