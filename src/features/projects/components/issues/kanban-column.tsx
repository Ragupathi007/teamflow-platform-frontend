import { useMemo } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { ISSUE_STATUS_META } from '../../issues.constants'
import type { IssueStatus } from '../../issues.types'
import type { ProjectMember } from '../../project-members.types'
import { KanbanCard, type BoardIssue } from './kanban-card'

interface KanbanColumnProps {
  status: IssueStatus
  issues: BoardIssue[]
  projectKey: string
  members?: ProjectMember[]
  showProjectBadge?: boolean
  canManage: boolean
  isDropActive?: boolean
  pendingIssueIds: Set<string>
  onSelectIssue: (issue: BoardIssue) => void
  onMoveStatus: (issueId: string, status: IssueStatus) => void
  onCreateInStatus?: (status: IssueStatus) => void
}

export function KanbanColumn({
  status,
  issues,
  projectKey,
  members = [],
  showProjectBadge = false,
  canManage,
  isDropActive = false,
  pendingIssueIds,
  onSelectIssue,
  onMoveStatus,
  onCreateInStatus,
}: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: status,
    data: {
      type: 'column',
      status,
    },
  })
  const meta = ISSUE_STATUS_META[status]
  const issueIds = useMemo(() => issues.map((item) => item.id), [issues])
  const highlighted = isOver || isDropActive

  return (
    <section
      ref={setNodeRef}
      aria-label={`${meta.label} column`}
      className={cn(
        'bg-surface-subtle/90 border-border flex h-full min-w-[272px] flex-1 flex-col rounded-lg border transition-[border-color,background-color,box-shadow] duration-200',
        highlighted &&
          'border-primary/50 bg-primary/[0.045] ring-2 ring-primary/15',
      )}
    >
      {/* Column Header */}
      <div className="border-border/80 flex shrink-0 items-center justify-between gap-2 border-b px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn('size-2.5 shrink-0 rounded-full', meta.dotClass)}
            aria-hidden="true"
          />
          <h2 className="text-foreground truncate text-xs font-semibold tracking-wider uppercase">
            {meta.label}
          </h2>
          <Badge
            variant="neutral"
            className="h-5 min-w-5 justify-center px-1.5 text-[11px] font-semibold tabular-nums"
          >
            {issues.length}
          </Badge>
        </div>

        {canManage && onCreateInStatus ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:text-foreground size-6.5"
                onClick={() => onCreateInStatus(status)}
                aria-label={`Create issue in ${meta.label}`}
              >
                <Plus className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>New issue in {meta.label}</TooltipContent>
          </Tooltip>
        ) : null}
      </div>

      {/* Column Items */}
      <SortableContext items={issueIds} strategy={verticalListSortingStrategy}>
        <div className="min-h-[180px] flex-1 space-y-2.5 overflow-y-auto p-2.5">
          {issues.length === 0 ? (
            <div
              className={cn(
                'flex h-32 items-center justify-center rounded-md border border-dashed px-4 text-center text-xs transition-all duration-200',
                highlighted
                  ? 'border-primary/55 text-primary bg-surface/80 scale-[0.99]'
                  : 'border-border text-muted-foreground',
              )}
            >
              {highlighted
                ? `Drop to move to ${meta.label}`
                : `No ${meta.label.toLowerCase()} issues`}
            </div>
          ) : (
            issues.map((issue) => (
              <KanbanCard
                key={issue.id}
                issue={issue}
                projectKey={projectKey}
                members={members}
                showProjectBadge={showProjectBadge}
                canManage={canManage}
                isPending={pendingIssueIds.has(issue.id)}
                onSelect={onSelectIssue}
                onMoveStatus={onMoveStatus}
              />
            ))
          )}
        </div>
      </SortableContext>
    </section>
  )
}
