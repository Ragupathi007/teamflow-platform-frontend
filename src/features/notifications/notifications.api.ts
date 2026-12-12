import { api } from '@/lib/axios'
import type { ApiMessageResponse, ApiSuccessResponse } from '@/types/api'
import type {
  ListNotificationsParams,
  MarkAllReadResponse,
  NotificationItem,
  UnreadCountResponse,
} from './notifications.types'

export async function getNotificationsRequest(
  params: ListNotificationsParams = {},
): Promise<NotificationItem[]> {
  const clean: Record<string, string | number | boolean> = {}
  if (typeof params.isRead === 'boolean') clean.isRead = String(params.isRead)
  if (params.type) clean.type = params.type
  if (params.sortBy) clean.sortBy = params.sortBy
  if (params.sortOrder) clean.sortOrder = params.sortOrder
  if (typeof params.limit === 'number') clean.limit = params.limit
  if (typeof params.offset === 'number') clean.offset = params.offset

  const { data } = await api.get<ApiSuccessResponse<NotificationItem[]>>(
    '/notifications',
    { params: clean },
  )
  return data.data
}

export async function getUnreadNotificationCountRequest(): Promise<number> {
  const { data } = await api.get<ApiSuccessResponse<UnreadCountResponse>>(
    '/notifications/unread-count',
  )
  return data.data.unreadCount
}

export async function markNotificationReadRequest(
  notificationId: string,
): Promise<NotificationItem> {
  const { data } = await api.patch<ApiSuccessResponse<NotificationItem>>(
    `/notifications/${notificationId}/read`,
  )
  return data.data
}

export async function markAllNotificationsReadRequest(): Promise<MarkAllReadResponse> {
  const { data } = await api.patch<ApiSuccessResponse<MarkAllReadResponse>>(
    '/notifications/read-all',
  )
  return data.data
}

export async function deleteNotificationRequest(
  notificationId: string,
): Promise<ApiMessageResponse> {
  const { data } = await api.delete<ApiMessageResponse>(
    `/notifications/${notificationId}`,
  )
  return data
}
