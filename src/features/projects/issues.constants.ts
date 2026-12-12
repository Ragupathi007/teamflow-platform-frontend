import {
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
import type { IssuePriority, IssueStatus, IssueType } from './issues.types'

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
    dotClass: 'bg-muted-foreground',
    badgeClass: 'border-border bg-surface-subtle text-muted-foreground',
  },
  todo: {
    label: 'To Do',
    dotClass: 'bg-primary',
    badgeClass: 'border-primary/25 bg-primary/10 text-primary',
  },
  in_progress: {
    label: 'In Progress',
    dotClass: 'bg-warning',
    badgeClass: 'border-warning/30 bg-warning/10 text-warning',
  },
  in_review: {
    label: 'In Review',
    dotClass: 'bg-secondary',
    badgeClass: 'border-secondary/25 bg-secondary/10 text-secondary',
  },
  done: {
    label: 'Done',
    dotClass: 'bg-success',
    badgeClass: 'border-success/25 bg-success/10 text-success',
  },
}

export const ISSUE_PRIORITY_META: Record<
  IssuePriority,
  { label: string; icon: LucideIcon; className: string }
> = {
  lowest: {
    label: 'Lowest',
    icon: ChevronsDown,
    className: 'border-border bg-surface-subtle text-muted-foreground',
  },
  low: {
    label: 'Low',
    icon: ArrowDown,
    className: 'border-primary/20 bg-primary/8 text-primary',
  },
  medium: {
    label: 'Medium',
    icon: ArrowRight,
    className: 'border-secondary/25 bg-secondary/10 text-secondary',
  },
  high: {
    label: 'High',
    icon: ArrowUp,
    className: 'border-warning/30 bg-warning/10 text-warning',
  },
  highest: {
    label: 'Highest',
    icon: ChevronsUp,
    className: 'border-error/25 bg-error/10 text-error',
  },
}

export const ISSUE_TYPE_META: Record<
  IssueType,
  { label: string; icon: LucideIcon; iconClass: string; badgeClass: string }
> = {
  task: {
    label: 'Task',
    icon: CheckSquare,
    iconClass: 'text-primary',
    badgeClass: 'border-primary/20 bg-primary/8 text-primary',
  },
  bug: {
    label: 'Bug',
    icon: Bug,
    iconClass: 'text-error',
    badgeClass: 'border-error/25 bg-error/10 text-error',
  },
  story: {
    label: 'Story',
    icon: Bookmark,
    iconClass: 'text-success',
    badgeClass: 'border-success/25 bg-success/10 text-success',
  },
  epic: {
    label: 'Epic',
    icon: Zap,
    iconClass: 'text-secondary',
    badgeClass: 'border-secondary/25 bg-secondary/10 text-secondary',
  },
}
