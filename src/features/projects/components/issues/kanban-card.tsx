import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import {
  ArrowRightLeft,
  Check,
  GripVertical,
  Loader2,
  MoreHorizontal,
  UserX,
} from 'lucide-react'
import { UserAvatar } from '@/components/common/user-avatar'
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
import { IssuePriorityBadge } from './issue-badges'

interface KanbanCardProps {
  issue: Issue
  projectKey: string
  members: ProjectMember[]
  canManage: boolean
  isPending?: boolean
  onSelect: (issueId: string) => void
  onMoveStatus: (issueId: string, status: IssueStatus) => void
}

interface KanbanCardSurfaceProps {
  issue: Issue
  projectKey: string
  assigneeName: string | null
  canManage: boolean
  isPending?: boolean
  isDragging?: boolean
  isOverlay?: boolean
  onSelect?: (issueId: string) => void
  onMoveStatus?: (issueId: string, status: IssueStatus) => void
  keyboardDragProps?: Record<string, unknown>
}

export function KanbanCardSurface({
  issue,
  projectKey,
  assigneeName,
  canManage,
  isPending = false,
  isDragging = false,
  isOverlay = false,
  onSelect,
  onMoveStatus,
  keyboardDragProps,
}: KanbanCardSurfaceProps) {
  const typeMeta = ISSUE_TYPE_META[issue.type]
  const TypeIcon = typeMeta.icon
  const priorityMeta = ISSUE_PRIORITY_META[issue.priority]
  const PriorityIcon = priorityMeta.icon

  const handleOpen = () => {
    if (isDragging || isOverlay) return
    onSelect?.(issue.id)
  }

  return (
    <div
      onClick={handleOpen}
      className={cn(
        'bg-surface border-border group relative rounded-md border p-3.5 text-left shadow-[var(--shadow-card)] transition-all duration-150 select-none',
        !isOverlay &&
          'hover:border-primary/35 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] cursor-pointer',
        isDragging && 'opacity-40',
        isOverlay && 'border-primary/50 shadow-[var(--shadow-overlay)] ring-2 ring-primary/15',
        isPending && 'opacity-80',
      )}
    >
      {/* Full-card accessible keyboard trigger (no nested interactive children) */}
      {!isOverlay ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            handleOpen()
          }}
          aria-label={`Open ${projectKey}-${issue.issueNumber}: ${issue.title}`}
          className="focus-visible:ring-ring absolute inset-0 z-0 rounded-md focus-visible:ring-2 focus-visible:outline-none"
        />
      ) : null}

      {/* Top Row: Drag Handle + Type + Issue Key + Quick Move Menu */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          {canManage && !isOverlay && keyboardDragProps ? (
            <button
              type="button"
              {...keyboardDragProps}
              onClick={(e) => e.stopPropagation()}
              aria-label={`Reorder or move ${projectKey}-${issue.issueNumber}`}
              className="text-muted-foreground/60 hover:text-foreground pointer-events-auto -ml-1 flex size-5 shrink-0 cursor-grab items-center justify-center rounded active:cursor-grabbing"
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
          <span className="text-muted-foreground font-mono text-[11px] font-medium">
            {projectKey}-{issue.issueNumber}
          </span>
          {isPending ? (
            <Loader2
              className="text-primary size-3 animate-spin"
              aria-label="Updating status"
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
                  className="text-muted-foreground hover:text-foreground size-6 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  aria-label={`Actions for ${projectKey}-${issue.issueNumber}`}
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

      {/* Title */}
      <p className="text-foreground pointer-events-none relative z-10 mt-2 line-clamp-2 text-sm leading-snug font-medium">
        {issue.title}
      </p>

      {/* Bottom Row: Priority + Assignee */}
      <div className="pointer-events-none relative z-10 mt-3 flex items-center justify-between gap-2">
        {isOverlay ? (
          <IssuePriorityBadge priority={issue.priority} />
        ) : (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
              priorityMeta.className,
            )}
          >
            <PriorityIcon className="size-3" aria-hidden="true" />
            {priorityMeta.label}
          </span>
        )}

        {assigneeName ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="pointer-events-auto flex items-center">
                <UserAvatar
                  name={assigneeName}
                  size="xs"
                  className="size-6 text-[10px]"
                />
              </span>
            </TooltipTrigger>
            <TooltipContent>Assigned to {assigneeName}</TooltipContent>
          </Tooltip>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="bg-muted text-muted-foreground pointer-events-auto flex size-6 items-center justify-center rounded-full">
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
  members,
  canManage,
  isPending = false,
  onSelect,
  onMoveStatus,
}: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: issue.id,
      data: { issue },
      disabled: !canManage || isPending,
    })

  const assigneeName = issue.assigneeId
    ? (members.find((m) => m.userId === issue.assigneeId)?.name ?? null)
    : null

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      onPointerDown={
        canManage && !isPending
          ? (listeners?.onPointerDown as React.PointerEventHandler<HTMLDivElement>)
          : undefined
      }
      className="touch-manipulation"
    >
      <KanbanCardSurface
        issue={issue}
        projectKey={projectKey}
        assigneeName={assigneeName}
        canManage={canManage}
        isPending={isPending}
        isDragging={isDragging}
        onSelect={onSelect}
        onMoveStatus={onMoveStatus}
        keyboardDragProps={
          canManage && !isPending
            ? {
                ...attributes,
                onKeyDown: listeners?.onKeyDown,
              }
            : undefined
        }
      />
    </div>
  )
}
