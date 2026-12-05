import { useCallback, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { ISSUE_STATUSES } from '../../issues.constants'
import { useUpdateIssueStatus } from '../../issues.hooks'
import type { Issue, IssueStatus } from '../../issues.types'
import type { ProjectMember } from '../../project-members.types'
import { KanbanCardSurface } from './kanban-card'
import { KanbanColumn } from './kanban-column'

interface KanbanBoardProps {
  projectId: string
  projectKey: string
  issues: Issue[]
  members: ProjectMember[]
  visibleStatuses?: IssueStatus[]
  canManage: boolean
  onSelectIssue: (issueId: string) => void
  onCreateInStatus: (status: IssueStatus) => void
}

export function KanbanBoard({
  projectId,
  projectKey,
  issues,
  members,
  visibleStatuses = ISSUE_STATUSES,
  canManage,
  onSelectIssue,
  onCreateInStatus,
}: KanbanBoardProps) {
  const moveStatusMutation = useUpdateIssueStatus(projectId)
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null)
  const [pendingIssueIds, setPendingIssueIds] = useState<Set<string>>(
    () => new Set(),
  )
  const lastDragEndRef = useRef<number>(0)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const issuesByStatus = useMemo(() => {
    const grouped: Record<IssueStatus, Issue[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    }
    for (const issue of issues) {
      grouped[issue.status].push(issue)
    }
    return grouped
  }, [issues])

  const activeIssue = useMemo(
    () => issues.find((item) => item.id === activeIssueId) ?? null,
    [issues, activeIssueId],
  )

  const activeAssigneeName = useMemo(() => {
    if (!activeIssue?.assigneeId) return null
    return (
      members.find((m) => m.userId === activeIssue.assigneeId)?.name ?? null
    )
  }, [activeIssue, members])

  const handleSelectIssue = useCallback(
    (issueId: string) => {
      if (Date.now() - lastDragEndRef.current < 150) {
        return
      }
      onSelectIssue(issueId)
    },
    [onSelectIssue],
  )

  const moveIssueToStatus = useCallback(
    (issueId: string, targetStatus: IssueStatus) => {
      const current = issues.find((item) => item.id === issueId)
      if (!current || current.status === targetStatus) {
        return
      }
      if (pendingIssueIds.has(issueId)) {
        return
      }

      setPendingIssueIds((prev) => {
        const next = new Set(prev)
        next.add(issueId)
        return next
      })

      moveStatusMutation.mutate(
        { issueId, status: targetStatus },
        {
          onSettled: () => {
            setPendingIssueIds((prev) => {
              const next = new Set(prev)
              next.delete(issueId)
              return next
            })
          },
        },
      )
    },
    [issues, pendingIssueIds, moveStatusMutation],
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveIssueId(String(event.active.id))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    lastDragEndRef.current = Date.now()
    setActiveIssueId(null)
    if (!canManage || !event.over) {
      return
    }

    const issueId = String(event.active.id)
    const targetStatus = String(event.over.id) as IssueStatus
    if (!ISSUE_STATUSES.includes(targetStatus)) {
      return
    }

    moveIssueToStatus(issueId, targetStatus)
  }

  const handleDragCancel = () => {
    lastDragEndRef.current = Date.now()
    setActiveIssueId(null)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex h-full min-h-0 gap-3.5 overflow-x-auto pb-2">
        {visibleStatuses.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            issues={issuesByStatus[status]}
            projectKey={projectKey}
            members={members}
            canManage={canManage}
            pendingIssueIds={pendingIssueIds}
            onSelectIssue={handleSelectIssue}
            onMoveStatus={moveIssueToStatus}
            onCreateInStatus={onCreateInStatus}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={null}>
        {activeIssue ? (
          <div className="w-[292px] sm:w-[304px]">
            <KanbanCardSurface
              issue={activeIssue}
              projectKey={projectKey}
              assigneeName={activeAssigneeName}
              canManage={canManage}
              isOverlay
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
