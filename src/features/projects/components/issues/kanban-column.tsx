import { useDroppable } from '@dnd-kit/core'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { Issue, IssueStatus } from '../../issues.types'
import type { ProjectMember } from '../../project-members.types'
import { ISSUE_STATUS_META } from '../../issues.constants'
import { KanbanCard } from './kanban-card'

interface KanbanColumnProps {
  status: IssueStatus
  issues: Issue[]
  projectKey: string
  members: ProjectMember[]
  canManage: boolean
  pendingIssueIds: Set<string>
  onSelectIssue: (issueId: string) => void
  onMoveStatus: (issueId: string, status: IssueStatus) => void
  onCreateInStatus: (status: IssueStatus) => void
}

export function KanbanColumn({
  status,
  issues,
  projectKey,
  members,
  canManage,
  pendingIssueIds,
  onSelectIssue,
  onMoveStatus,
  onCreateInStatus,
}: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: status,
  })
  const meta = ISSUE_STATUS_META[status]

  return (
    <section
      ref={setNodeRef}
      aria-label={`${meta.label} column`}
      className={cn(
        'bg-surface-subtle/85 border-border flex h-full w-[296px] shrink-0 flex-col rounded-lg border transition-colors sm:w-[308px]',
        isOver && 'border-primary/60 bg-primary/[0.04] ring-2 ring-primary/20',
      )}
    >
      {/* Column Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn('size-2 shrink-0 rounded-full', meta.dotClass)}
            aria-hidden="true"
          />
          <h2 className="truncate text-xs font-semibold tracking-wide uppercase">
            {meta.label}
          </h2>
          <Badge
            variant="neutral"
            className="h-5 min-w-5 justify-center px-1.5 text-[11px] tabular-nums"
          >
            {issues.length}
          </Badge>
        </div>

        {canManage ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:text-foreground size-6"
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

      {/* Independent Column Vertical Scroll */}
      <div className="min-h-[140px] flex-1 space-y-2.5 overflow-y-auto p-2.5">
        {issues.length === 0 ? (
          <div
            className={cn(
              'flex h-28 items-center justify-center rounded-md border border-dashed px-3 text-center text-xs transition-colors',
              isOver
                ? 'border-primary/50 text-primary bg-background/60'
                : 'text-muted-foreground',
            )}
          >
            {isOver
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
              canManage={canManage}
              isPending={pendingIssueIds.has(issue.id)}
              onSelect={onSelectIssue}
              onMoveStatus={onMoveStatus}
            />
          ))
        )}
      </div>
    </section>
  )
}
