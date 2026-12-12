import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { io, type Socket } from 'socket.io-client'
import { toast } from 'sonner'
import { useAppSelector } from '@/app/hooks'
import { selectAuthToken } from '@/features/auth/auth.selectors'
import { env } from '@/lib/env'
import { queryKeys } from '@/lib/query-keys'
import { resolveNotificationTarget } from './notification-utils'
import type { NotificationItem } from './notifications.types'

function getSocketOrigin(): string {
  try {
    if (env.apiBaseUrl.startsWith('http://') || env.apiBaseUrl.startsWith('https://')) {
      return new URL(env.apiBaseUrl).origin
    }
  } catch {
    // Fallback to window origin
  }
  return typeof window !== 'undefined' ? window.location.origin : ''
}

interface NotificationSocketProps {
  onNewNotification?: (notification: NotificationItem) => void
}

export function NotificationSocket({
  onNewNotification,
}: NotificationSocketProps) {
  const token = useAppSelector(selectAuthToken)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const onNewRef = useRef(onNewNotification)

  useEffect(() => {
    onNewRef.current = onNewNotification
  }, [onNewNotification])

  useEffect(() => {
    if (!token) return

    const socketOrigin = getSocketOrigin()
    if (!socketOrigin) return

    let hasConnectedOnce = false
    const socket: Socket = io(socketOrigin, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1500,
      reconnectionDelayMax: 10_000,
    })

    socket.on('connect', () => {
      if (hasConnectedOnce) {
        // Sync any missed notifications after reconnect
        void queryClient.invalidateQueries({ queryKey: ['notifications'] })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.notificationUnreadCount,
        })
      }
      hasConnectedOnce = true
    })

    socket.on('notification:new', (notification: NotificationItem) => {
      if (!notification?.id) return

      const existingCount =
        queryClient.getQueryData<number>(queryKeys.notificationUnreadCount) ?? 0
      queryClient.setQueryData<number>(
        queryKeys.notificationUnreadCount,
        existingCount + (notification.isRead ? 0 : 1),
      )

      const cachedLists = queryClient.getQueriesData<NotificationItem[]>({
        queryKey: ['notifications'],
      })
      for (const [key, list] of cachedLists) {
        if (!Array.isArray(list)) continue
        const params = (key[1] ?? {}) as { isRead?: boolean }
        if (params.isRead === true) continue
        if (list.some((item) => item.id === notification.id)) continue
        queryClient.setQueryData<NotificationItem[]>(key, [
          notification,
          ...list,
        ])
      }

      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboardSummary,
      })

      onNewRef.current?.(notification)

      toast.info(notification.title, {
        description: notification.message,
        action: {
          label: 'View',
          onClick: () => navigate(resolveNotificationTarget(notification)),
        },
      })
    })

    return () => {
      socket.disconnect()
    }
  }, [token, queryClient, navigate])

  return null
}
