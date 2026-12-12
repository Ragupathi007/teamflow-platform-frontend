import {
  AtSign,
  Building2,
  FolderKanban,
  KanbanSquare,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { NotificationItem } from './notifications.types'

export function getNotificationVisual(type: string) {
  if (type.startsWith('WORKSPACE_')) {
    return {
      icon: Building2,
      bgClass: 'bg-primary/10 text-primary',
    }
  }
  if (type.startsWith('PROJECT_')) {
    return {
      icon: FolderKanban,
      bgClass: 'bg-secondary/10 text-secondary',
    }
  }
  if (type === 'USER_MENTIONED') {
    return {
      icon: AtSign,
      bgClass: 'bg-warning/12 text-warning',
    }
  }
  if (type === 'COMMENT_ADDED') {
    return {
      icon: MessageSquare,
      bgClass: 'bg-success/12 text-success',
    }
  }
  if (type.includes('ROLE')) {
    return {
      icon: ShieldCheck,
      bgClass: 'bg-secondary/10 text-secondary',
    }
  }
  if (type.startsWith('ISSUE_')) {
    return {
      icon: KanbanSquare,
      bgClass: 'bg-primary/10 text-primary',
    }
  }
  return {
    icon: Sparkles,
    bgClass: 'bg-primary/10 text-primary',
  }
}

export function resolveNotificationTarget(item: NotificationItem): string {
  switch (item.entityType) {
    case 'workspace':
      return `/workspaces/${item.entityId}`
    case 'project':
      return `/projects`
    case 'issue':
      return `/issues?issueId=${encodeURIComponent(item.entityId)}`
    default:
      return '/notifications'
  }
}
