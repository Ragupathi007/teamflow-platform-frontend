import {
  AlertOctagon,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bookmark,
  Bug,
  CheckSquare,
  ChevronsDown,
  ChevronsUp,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { IssuePriority, IssueStatus, IssueType } from '../../issues.types'

export const ISSUE_STATUSES: IssueStatus[] = [
  'backlog',
  'todo',
  'in_progress',
  'in_review',
  'done',
]

export const ISSUE_TYPES: IssueType[] = ['task', 'bug', 'story', 'epic']

export const ISSUE_PRIORITIES: IssuePriority[] = [
  'lowest',
  'low',
  'medium',
  'high',
  'highest',
]

export const ISSUE_STATUS_META: Record<
  IssueStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  backlog: {
    label: 'Backlog',
    dotClass: 'bg-slate-400 dark:bg-slate-500',
    badgeClass:
      'border-slate-200 bg-slate-100/80 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300',
  },
  todo: {
    label: 'To Do',
    dotClass: 'bg-blue-500',
    badgeClass:
      'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-blue-300',
  },
  in_progress: {
    label: 'In Progress',
    dotClass: 'bg-amber-500',
    badgeClass:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300',
  },
  in_review: {
    label: 'In Review',
    dotClass: 'bg-violet-500',
    badgeClass:
      'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800/70 dark:bg-violet-950/60 dark:text-violet-300',
  },
  done: {
    label: 'Done',
    dotClass: 'bg-emerald-500',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
}

export const ISSUE_PRIORITY_META: Record<
  IssuePriority,
  { label: string; icon: LucideIcon; className: string }
> = {
  lowest: {
    label: 'Lowest',
    icon: ChevronsDown,
    className:
      'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400',
  },
  low: {
    label: 'Low',
    icon: ArrowDown,
    className:
      'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-300',
  },
  medium: {
    label: 'Medium',
    icon: ArrowRight,
    className:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300',
  },
  high: {
    label: 'High',
    icon: ArrowUp,
    className:
      'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-300',
  },
  highest: {
    label: 'Highest',
    icon: ChevronsUp,
    className:
      'border-red-200 bg-red-50 text-red-700 dark:border-red-800/70 dark:bg-red-950/60 dark:text-red-300',
  },
}

export const ISSUE_TYPE_META: Record<
  IssueType,
  { label: string; icon: LucideIcon; iconClass: string; badgeClass: string }
> = {
  task: {
    label: 'Task',
    icon: CheckSquare,
    iconClass: 'text-blue-600 dark:text-blue-400',
    badgeClass:
      'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300',
  },
  bug: {
    label: 'Bug',
    icon: Bug,
    iconClass: 'text-red-600 dark:text-red-400',
    badgeClass:
      'border-red-200 bg-red-50 text-red-700 dark:border-red-800/70 dark:bg-red-950/60 dark:text-red-300',
  },
  story: {
    label: 'Story',
    icon: Bookmark,
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  epic: {
    label: 'Epic',
    icon: Zap,
    iconClass: 'text-violet-600 dark:text-violet-400',
    badgeClass:
      'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800/70 dark:bg-violet-950/60 dark:text-violet-300',
  },
}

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
