export type NotificationType =
  | 'WORKSPACE_MEMBER_ADDED'
  | 'WORKSPACE_ROLE_CHANGED'
  | 'WORKSPACE_MEMBER_REMOVED'
  | 'PROJECT_MEMBER_ADDED'
  | 'PROJECT_ROLE_CHANGED'
  | 'PROJECT_MEMBER_REMOVED'
  | 'ISSUE_ASSIGNED'
  | 'ISSUE_REASSIGNED'
  | 'ISSUE_STATUS_CHANGED'
  | 'ISSUE_PRIORITY_CHANGED'
  | 'ISSUE_UPDATED'
  | 'COMMENT_ADDED'
  | 'USER_MENTIONED'

export interface NotificationItem {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  entityType: string
  entityId: string
  isRead: boolean
  createdAt: string
  readAt: string | null
}

export interface ListNotificationsParams {
  isRead?: boolean
  type?: NotificationType
  sortBy?: 'createdAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export interface UnreadCountResponse {
  unreadCount: number
}

export interface MarkAllReadResponse {
  updatedCount: number
}
