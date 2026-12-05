import { AlertOctagon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  ISSUE_PRIORITY_META,
  ISSUE_STATUS_META,
  ISSUE_TYPE_META,
} from '../../issues.constants'
import type { IssuePriority, IssueStatus, IssueType } from '../../issues.types'

export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  const meta = ISSUE_STATUS_META[status]
  return (
    <Badge
      variant="outline"
      className={cn('gap-1.5 font-medium', meta.badgeClass)}
    >
      <span className={cn('size-1.5 rounded-full', meta.dotClass)} />
      {meta.label}
    </Badge>
  )
}

export function IssuePriorityBadge({ priority }: { priority: IssuePriority }) {
  const meta = ISSUE_PRIORITY_META[priority]
  const Icon = priority === 'highest' ? AlertOctagon : meta.icon
  return (
    <Badge
      variant="outline"
      className={cn('gap-1 font-medium', meta.className)}
    >
      <Icon className="size-3" aria-hidden="true" />
      {meta.label}
    </Badge>
  )
}

export function IssueTypeBadge({ type }: { type: IssueType }) {
  const meta = ISSUE_TYPE_META[type]
  const Icon = meta.icon
  return (
    <Badge
      variant="outline"
      className={cn('gap-1 font-medium', meta.badgeClass)}
    >
      <Icon className={cn('size-3', meta.iconClass)} aria-hidden="true" />
      {meta.label}
    </Badge>
  )
}
