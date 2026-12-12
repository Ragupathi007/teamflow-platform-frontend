import { useCallback, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type DropAnimation,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { ISSUE_STATUSES } from '../../issues.constants'
import { useUpdateIssueStatus } from '../../issues.hooks'
import type { IssueStatus } from '../../issues.types'
import type { ProjectMember } from '../../project-members.types'
import { KanbanCardSurface, type BoardIssue } from './kanban-card'
import { KanbanColumn } from './kanban-column'

interface KanbanBoardProps {
  projectId?: string
  projectKey?: string
  issues: BoardIssue[]
  members?: ProjectMember[]
  visibleStatuses?: IssueStatus[]
  showProjectBadge?: boolean
  canManage: boolean
  onSelectIssue: (issue: BoardIssue) => void
  onCreateInStatus?: (status: IssueStatus) => void
}

const DROP_ANIMATION: DropAnimation = {
  duration: 220,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.4',
      },
    },
  }),
}

function buildGroupedColumns(
  issues: BoardIssue[],
  orderOverrides: Partial<Record<IssueStatus, string[]>> = {},
): Record<IssueStatus, BoardIssue[]> {
  const grouped: Record<IssueStatus, BoardIssue[]> = {
    backlog: [],
    todo: [],
    in_progress: [],
    in_review: [],
    done: [],
  }

  for (const issue of issues) {
    grouped[issue.status]?.push(issue)
  }

  for (const status of ISSUE_STATUSES) {
    const order = orderOverrides[status]
    if (!order || order.length === 0) continue
    const rank = new Map(order.map((id, idx) => [id, idx]))
    grouped[status].sort((a, b) => {
      const ra = rank.get(a.id) ?? Number.MAX_SAFE_INTEGER
      const rb = rank.get(b.id) ?? Number.MAX_SAFE_INTEGER
      return ra - rb
    })
  }

  return grouped
}

export function KanbanBoard({
  projectId,
  projectKey = 'ISS',
  issues,
  members = [],
  visibleStatuses = ISSUE_STATUSES,
  showProjectBadge = false,
  canManage,
  onSelectIssue,
  onCreateInStatus,
}: KanbanBoardProps) {
  const moveStatusMutation = useUpdateIssueStatus(projectId)
  const [orderOverrides, setOrderOverrides] = useState<
    Partial<Record<IssueStatus, string[]>>
  >({})
  const [dragColumns, setDragColumns] = useState<Record<
    IssueStatus,
    BoardIssue[]
  > | null>(null)
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null)
  const [activeOverStatus, setActiveOverStatus] = useState<IssueStatus | null>(
    null,
  )
  const [pendingIssueIds, setPendingIssueIds] = useState<Set<string>>(
    () => new Set(),
  )
  const lastDragEndRef = useRef<number>(0)
  const dragOriginStatusRef = useRef<IssueStatus | null>(null)

  const serverColumns = useMemo(
    () => buildGroupedColumns(issues, orderOverrides),
    [issues, orderOverrides],
  )

  const columns = dragColumns ?? serverColumns

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const findContainerStatus = useCallback(
    (
      id: string,
      source: Record<IssueStatus, BoardIssue[]> = columns,
    ): IssueStatus | null => {
      if (ISSUE_STATUSES.includes(id as IssueStatus)) {
        return id as IssueStatus
      }
      for (const status of ISSUE_STATUSES) {
        if (source[status].some((item) => item.id === id)) {
          return status
        }
      }
      return null
    },
    [columns],
  )

  const activeIssue = useMemo(() => {
    if (!activeIssueId) return null
    for (const status of ISSUE_STATUSES) {
      const found = columns[status].find((item) => item.id === activeIssueId)
      if (found) return found
    }
    return issues.find((item) => item.id === activeIssueId) ?? null
  }, [columns, issues, activeIssueId])

  const activeAssigneeName = useMemo(() => {
    if (!activeIssue) return null
    if (activeIssue.assigneeName) return activeIssue.assigneeName
    if (!activeIssue.assigneeId) return null
    return (
      members.find((m) => m.userId === activeIssue.assigneeId)?.name ?? null
    )
  }, [activeIssue, members])

  const handleSelectIssue = useCallback(
    (issue: BoardIssue) => {
      if (Date.now() - lastDragEndRef.current < 160) {
        return
      }
      onSelectIssue(issue)
    },
    [onSelectIssue],
  )

  const persistStatusChange = useCallback(
    (issueId: string, targetStatus: IssueStatus) => {
      const serverIssue = issues.find((item) => item.id === issueId)
      if (!serverIssue || serverIssue.status === targetStatus) {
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

  const handleMoveStatusFromMenu = useCallback(
    (issueId: string, targetStatus: IssueStatus) => {
      persistStatusChange(issueId, targetStatus)
    },
    [persistStatusChange],
  )

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id)
    const snapshot = buildGroupedColumns(issues, orderOverrides)
    setDragColumns(snapshot)
    setActiveIssueId(id)
    const origin = findContainerStatus(id, snapshot)
    dragOriginStatusRef.current = origin
    setActiveOverStatus(origin)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!canManage || !over) return

    const activeId = String(active.id)
    const overId = String(over.id)

    setDragColumns((prev) => {
      const current = prev ?? serverColumns
      const activeContainer = findContainerStatus(activeId, current)
      const overContainer = findContainerStatus(overId, current)

      setActiveOverStatus(overContainer)

      if (
        !activeContainer ||
        !overContainer ||
        activeContainer === overContainer
      ) {
        return current
      }

      const sourceItems = current[activeContainer]
      const targetItems = current[overContainer]
      const activeIndex = sourceItems.findIndex((item) => item.id === activeId)
      if (activeIndex === -1) return current

      const overIndex = targetItems.findIndex((item) => item.id === overId)
      const movingItem = {
        ...sourceItems[activeIndex],
        status: overContainer,
      }

      const nextSource = sourceItems.filter((item) => item.id !== activeId)
      const insertAt = overIndex >= 0 ? overIndex : targetItems.length
      const nextTarget = [
        ...targetItems.slice(0, insertAt),
        movingItem,
        ...targetItems.slice(insertAt),
      ]

      return {
        ...current,
        [activeContainer]: nextSource,
        [overContainer]: nextTarget,
      }
    })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    lastDragEndRef.current = Date.now()
    const { active, over } = event
    const activeId = String(active.id)
    const originStatus = dragOriginStatusRef.current
    const currentSnapshot = dragColumns ?? serverColumns

    setActiveIssueId(null)
    setActiveOverStatus(null)
    dragOriginStatusRef.current = null

    if (!canManage || !over) {
      setDragColumns(null)
      return
    }

    const overId = String(over.id)
    const activeContainer = findContainerStatus(activeId, currentSnapshot)
    const overContainer = findContainerStatus(overId, currentSnapshot)

    if (!activeContainer || !overContainer) {
      setDragColumns(null)
      return
    }

    if (activeContainer === overContainer) {
      const list = currentSnapshot[activeContainer]
      const oldIndex = list.findIndex((item) => item.id === activeId)
      const newIndex = list.findIndex((item) => item.id === overId)
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const reordered = arrayMove(list, oldIndex, newIndex).map((i) => i.id)
        setOrderOverrides((prev) => ({
          ...prev,
          [activeContainer]: reordered,
        }))
      } else {
        setOrderOverrides((prev) => ({
          ...prev,
          [overContainer]: list.map((i) => i.id),
        }))
      }
    }

    setDragColumns(null)

    if (originStatus && overContainer !== originStatus) {
      persistStatusChange(activeId, overContainer)
    } else if (activeContainer !== originStatus) {
      persistStatusChange(activeId, activeContainer)
    }
  }

  const handleDragCancel = () => {
    lastDragEndRef.current = Date.now()
    setActiveIssueId(null)
    setActiveOverStatus(null)
    dragOriginStatusRef.current = null
    setDragColumns(null)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex h-full min-h-0 gap-3.5 overflow-x-auto pb-2">
        {visibleStatuses.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            issues={columns[status]}
            projectKey={projectKey}
            members={members}
            showProjectBadge={showProjectBadge}
            canManage={canManage}
            isDropActive={activeOverStatus === status && activeIssueId !== null}
            pendingIssueIds={pendingIssueIds}
            onSelectIssue={handleSelectIssue}
            onMoveStatus={handleMoveStatusFromMenu}
            onCreateInStatus={onCreateInStatus}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={DROP_ANIMATION}>
        {activeIssue ? (
          <div className="w-[290px]">
            <KanbanCardSurface
              issue={activeIssue}
              projectKey={activeIssue.projectKey ?? projectKey}
              assigneeName={activeAssigneeName}
              showProjectBadge={showProjectBadge}
              canManage={canManage}
              isOverlay
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
