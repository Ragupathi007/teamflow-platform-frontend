import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { formatDistanceToNow } from 'date-fns'
import {
  ArrowRightLeft,
  Check,
  GripVertical,
  Loader2,
  MoreHorizontal,
  UserX,
} from 'lucide-react'
import { UserAvatar } from '@/components/common/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import {
  ISSUE_PRIORITY_META,
  ISSUE_STATUSES,
  ISSUE_STATUS_META,
  ISSUE_TYPE_META,
} from '../../issues.constants'
import type { Issue, IssueStatus } from '../../issues.types'
import type { ProjectMember } from '../../project-members.types'

export type BoardIssue = Issue & {
  projectKey?: string
  projectName?: string
  assigneeName?: string | null
}

interface KanbanCardProps {
  issue: BoardIssue
  projectKey: string
  members?: ProjectMember[]
  showProjectBadge?: boolean
  canManage: boolean
  isPending?: boolean
  onSelect: (issue: BoardIssue) => void
  onMoveStatus: (issueId: string, status: IssueStatus) => void
}

interface KanbanCardSurfaceProps {
  issue: BoardIssue
  projectKey: string
  assigneeName: string | null
  showProjectBadge?: boolean
  canManage: boolean
  isPending?: boolean
  isDragging?: boolean
  isOverlay?: boolean
  onSelect?: (issue: BoardIssue) => void
  onMoveStatus?: (issueId: string, status: IssueStatus) => void
  dragHandleProps?: Record<string, unknown>
}

export function KanbanCardSurface({
  issue,
  projectKey,
  assigneeName,
  showProjectBadge = false,
  canManage,
  isPending = false,
  isDragging = false,
  isOverlay = false,
  onSelect,
  onMoveStatus,
  dragHandleProps,
}: KanbanCardSurfaceProps) {
  const typeMeta = ISSUE_TYPE_META[issue.type]
  const TypeIcon = typeMeta.icon
  const priorityMeta = ISSUE_PRIORITY_META[issue.priority]
  const PriorityIcon = priorityMeta.icon
  const resolvedKey = issue.projectKey ?? projectKey

  const handleOpen = () => {
    if (isDragging || isOverlay) return
    onSelect?.(issue)
  }

  return (
    <div
      onClick={handleOpen}
      className={cn(
        'bg-surface border-border group relative rounded-md border p-3.5 text-left transition-[box-shadow,border-color,transform,opacity] duration-150 select-none',
        !isDragging && !isOverlay && 'shadow-[var(--shadow-card)]',
        !isOverlay &&
          'hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] cursor-pointer',
        isDragging &&
          'border-primary/40 bg-primary/[0.04] border-dashed opacity-35 shadow-none',
        isOverlay &&
          'border-primary/55 scale-[1.025] -rotate-[0.6deg] shadow-[var(--shadow-overlay)] ring-2 ring-primary/15 cursor-grabbing',
        isPending && 'opacity-80',
      )}
    >
      {/* Accessible full-card click target */}
      {!isOverlay ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            handleOpen()
          }}
          aria-label={`Open ${resolvedKey}-${issue.issueNumber}: ${issue.title}`}
          className="focus-visible:ring-primary absolute inset-0 z-0 rounded-md focus-visible:ring-2 focus-visible:outline-none"
        />
      ) : null}

      {/* Top row: grip, type icon, key, project badge, quick-move menu */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          {canManage && !isOverlay && dragHandleProps ? (
            <button
              type="button"
              {...dragHandleProps}
              onClick={(e) => e.stopPropagation()}
              aria-label={`Drag ${resolvedKey}-${issue.issueNumber}`}
              className="text-muted-foreground/50 hover:text-foreground pointer-events-auto -ml-1 flex size-5 shrink-0 cursor-grab items-center justify-center rounded transition-colors active:cursor-grabbing"
            >
              <GripVertical className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}

          <Tooltip>
            <TooltipTrigger asChild>
              <span className="pointer-events-auto flex shrink-0 items-center">
                <TypeIcon
                  className={cn('size-3.5', typeMeta.iconClass)}
                  aria-hidden="true"
                />
              </span>
            </TooltipTrigger>
            <TooltipContent>{typeMeta.label}</TooltipContent>
          </Tooltip>

          <span className="text-muted-foreground font-mono text-[11px] font-semibold">
            {resolvedKey}-{issue.issueNumber}
          </span>

          {showProjectBadge && issue.projectName ? (
            <Badge
              variant="neutral"
              className="max-w-24 truncate px-1.5 py-0 text-[10px]"
            >
              {issue.projectName}
            </Badge>
          ) : null}

          {isPending ? (
            <Loader2
              className="text-primary size-3 animate-spin"
              aria-label="Saving status"
            />
          ) : null}
        </div>

        {canManage && !isOverlay && onMoveStatus ? (
          <div className="pointer-events-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground hover:text-foreground size-6 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  aria-label={`Actions for ${resolvedKey}-${issue.issueNumber}`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                onClick={(e) => e.stopPropagation()}
              >
                <DropdownMenuLabel className="flex items-center gap-1.5 text-xs">
                  <ArrowRightLeft className="size-3" />
                  Move to status
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {ISSUE_STATUSES.map((status) => {
                  const meta = ISSUE_STATUS_META[status]
                  const isCurrent = issue.status === status
                  return (
                    <DropdownMenuItem
                      key={status}
                      disabled={isCurrent || isPending}
                      onSelect={() => onMoveStatus(issue.id, status)}
                    >
                      <span
                        className={cn('size-2 rounded-full', meta.dotClass)}
                      />
                      <span>{meta.label}</span>
                      {isCurrent ? <Check className="ml-auto size-3.5" /> : null}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
      </div>

      {/* Issue Title */}
      <p className="text-foreground pointer-events-none relative z-10 mt-2.5 line-clamp-2 text-[13.5px] leading-snug font-medium">
        {issue.title}
      </p>

      {/* Footer: Priority pill + Updated time + Assignee */}
      <div className="pointer-events-none relative z-10 mt-3.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
              priorityMeta.className,
            )}
          >
            <PriorityIcon className="size-3" aria-hidden="true" />
            {priorityMeta.label}
          </span>
          <span className="text-muted-foreground/80 hidden truncate text-[10.5px] tabular-nums xl:inline">
            {formatDistanceToNow(new Date(issue.updatedAt), {
              addSuffix: false,
            })}
          </span>
        </div>

        {assigneeName ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="pointer-events-auto flex items-center">
                <UserAvatar
                  name={assigneeName}
                  size="xs"
                  className="ring-surface size-6 text-[10px] ring-2"
                />
              </span>
            </TooltipTrigger>
            <TooltipContent>Assigned to {assigneeName}</TooltipContent>
          </Tooltip>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="bg-surface-subtle border-border text-muted-foreground pointer-events-auto flex size-6 items-center justify-center rounded-full border">
                <UserX className="size-3" aria-hidden="true" />
              </span>
            </TooltipTrigger>
            <TooltipContent>Unassigned</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  )
}

export function KanbanCard({
  issue,
  projectKey,
  members = [],
  showProjectBadge = false,
  canManage,
  isPending = false,
  onSelect,
  onMoveStatus,
}: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: issue.id,
    data: {
      type: 'issue',
      issue,
      status: issue.status,
    },
    disabled: !canManage || isPending,
  })

  const assigneeName =
    issue.assigneeName ??
    (issue.assigneeId
      ? (members.find((m) => m.userId === issue.assigneeId)?.name ?? null)
      : null)

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition:
      transition ?? 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(canManage && !isPending ? attributes : {})}
      {...(canManage && !isPending ? listeners : {})}
      className="touch-manipulation"
    >
      <KanbanCardSurface
        issue={issue}
        projectKey={projectKey}
        assigneeName={assigneeName}
        showProjectBadge={showProjectBadge}
        canManage={canManage}
        isPending={isPending}
        isDragging={isDragging}
        onSelect={onSelect}
        onMoveStatus={onMoveStatus}
        dragHandleProps={
          canManage && !isPending
            ? { ...attributes, ...listeners }
            : undefined
        }
      />
    </div>
  )
}
