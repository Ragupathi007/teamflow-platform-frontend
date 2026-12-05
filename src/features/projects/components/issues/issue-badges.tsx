import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { IssuePriority, IssueStatus, IssueType } from '../../issues.types'
import { formatIssueLabel } from '../../issues.utils'

const statusStyles: Record<IssueStatus, string> = {
  backlog: 'bg-slate-100 text-slate-700 border-slate-200',
  todo: 'bg-blue-50 text-blue-700 border-blue-200',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
  in_review: 'bg-violet-50 text-violet-700 border-violet-200',
  done: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

const priorityStyles: Record<IssuePriority, string> = {
  lowest: 'bg-slate-100 text-slate-600 border-slate-200',
  low: 'bg-sky-50 text-sky-700 border-sky-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-orange-50 text-orange-700 border-orange-200',
  highest: 'bg-red-50 text-red-700 border-red-200',
}

const typeStyles: Record<IssueType, string> = {
  task: 'bg-slate-100 text-slate-700 border-slate-200',
  bug: 'bg-red-50 text-red-700 border-red-200',
  story: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  epic: 'bg-violet-50 text-violet-700 border-violet-200',
}


export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  return <Badge variant="outline" className={cn('font-medium', statusStyles[status])}>{formatIssueLabel(status)}</Badge>
}

export function IssuePriorityBadge({ priority }: { priority: IssuePriority }) {
  return <Badge variant="outline" className={cn('font-medium', priorityStyles[priority])}>{formatIssueLabel(priority)}</Badge>
}

export function IssueTypeBadge({ type }: { type: IssueType }) {
  return <Badge variant="outline" className={cn('font-medium', typeStyles[type])}>{formatIssueLabel(type)}</Badge>
}
