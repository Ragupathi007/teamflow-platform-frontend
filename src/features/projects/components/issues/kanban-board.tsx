import { useCallback, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  TouchSensor,
  closestCorners,
  defaultDropAnimationSideEffects,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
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
  duration: 200,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0',
      },
    },
  }),
}

function buildGroupedColumns(
  issues: BoardIssue[],
  orderOverrides: Partial<Record<IssueStatus, string[]>> = {},
  optimisticStatuses: Record<string, IssueStatus> = {},
): Record<IssueStatus, BoardIssue[]> {
  const grouped: Record<IssueStatus, BoardIssue[]> = {
    backlog: [],
    todo: [],
    in_progress: [],
    in_review: [],
    done: [],
  }

  for (const issue of issues) {
    const effectiveStatus = optimisticStatuses[issue.id] ?? issue.status
    const entry =
      effectiveStatus === issue.status
        ? issue
        : { ...issue, status: effectiveStatus }
    grouped[effectiveStatus]?.push(entry)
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

function findStatusInColumns(
  id: string,
  source: Record<IssueStatus, BoardIssue[]>,
): IssueStatus | null {
  if (ISSUE_STATUSES.includes(id as IssueStatus)) {
    return id as IssueStatus
  }
  for (const status of ISSUE_STATUSES) {
    if (source[status].some((item) => item.id === id)) {
      return status
    }
  }
  return null
}

/**
 * Pointer-first collision detection for Kanban boards:
 * prioritizes exact card/column under pointer, then rect intersection, then closestCorners.
 */
const kanbanCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args)
  if (pointerCollisions.length > 0) {
    const itemCollision = pointerCollisions.find(
      (c) => !ISSUE_STATUSES.includes(String(c.id) as IssueStatus),
    )
    return itemCollision ? [itemCollision] : pointerCollisions
  }

  const intersectionCollisions = rectIntersection(args)
  if (intersectionCollisions.length > 0) {
    return intersectionCollisions
  }

  return closestCorners(args)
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
  const [optimisticStatuses, setOptimisticStatuses] = useState<
    Record<string, IssueStatus>
  >({})
  const [dragColumns, setDragColumns] = useState<Record<
    IssueStatus,
    BoardIssue[]
  > | null>(null)
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null)
  const [activeCardWidth, setActiveCardWidth] = useState<number | null>(null)
  const [activeOverStatus, setActiveOverStatus] = useState<IssueStatus | null>(
    null,
  )
  const [pendingIssueIds, setPendingIssueIds] = useState<Set<string>>(
    () => new Set(),
  )
  const lastDragEndRef = useRef<number>(0)
  const dragOriginStatusRef = useRef<IssueStatus | null>(null)
  const dragColumnsRef = useRef<Record<IssueStatus, BoardIssue[]> | null>(null)

  const serverColumns = useMemo(
    () => buildGroupedColumns(issues, orderOverrides, optimisticStatuses),
    [issues, orderOverrides, optimisticStatuses],
  )

  const columns = dragColumns ?? serverColumns

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 160, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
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
      if (Date.now() - lastDragEndRef.current < 180) {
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

      // Synchronous optimistic placement so drop animation lands in target column immediately
      setOptimisticStatuses((prev) => ({
        ...prev,
        [issueId]: targetStatus,
      }))

      setPendingIssueIds((prev) => {
        const next = new Set(prev)
        next.add(issueId)
        return next
      })

      moveStatusMutation.mutate(
        { issueId, status: targetStatus },
        {
          onSettled: () => {
            setOptimisticStatuses((prev) => {
              const next = { ...prev }
              delete next[issueId]
              return next
            })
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
    const snapshot = buildGroupedColumns(
      issues,
      orderOverrides,
      optimisticStatuses,
    )
    const initialWidth = event.active.rect.current.initial?.width ?? null

    dragColumnsRef.current = snapshot
    setDragColumns(snapshot)
    setActiveIssueId(id)
    setActiveCardWidth(initialWidth)

    const origin = findStatusInColumns(id, snapshot)
    dragOriginStatusRef.current = origin
    setActiveOverStatus(origin)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!canManage || !over) return

    const activeId = String(active.id)
    const overId = String(over.id)
    const current = dragColumnsRef.current ?? serverColumns
    const activeContainer = findStatusInColumns(activeId, current)
    const overContainer = findStatusInColumns(overId, current)

    if (!activeContainer || !overContainer) return

    if (activeOverStatus !== overContainer) {
      setActiveOverStatus(overContainer)
    }

    if (activeContainer === overContainer) {
      return
    }

    const sourceItems = current[activeContainer]
    const targetItems = current[overContainer]
    const activeIndex = sourceItems.findIndex((item) => item.id === activeId)
    if (activeIndex === -1) return

    const overIndex = targetItems.findIndex((item) => item.id === overId)
    const translatedRect = active.rect.current.translated
    const activeCenterY = translatedRect
      ? translatedRect.top + translatedRect.height / 2
      : null
    const isBelowOverItem =
      overIndex >= 0 &&
      activeCenterY !== null &&
      activeCenterY > over.rect.top + over.rect.height / 2

    const insertAt =
      overIndex >= 0
        ? overIndex + (isBelowOverItem ? 1 : 0)
        : targetItems.length

    const movingItem: BoardIssue = {
      ...sourceItems[activeIndex],
      status: overContainer,
    }

    const nextColumns: Record<IssueStatus, BoardIssue[]> = {
      ...current,
      [activeContainer]: sourceItems.filter((item) => item.id !== activeId),
      [overContainer]: [
        ...targetItems.slice(0, insertAt),
        movingItem,
        ...targetItems.slice(insertAt),
      ],
    }

    dragColumnsRef.current = nextColumns
    setDragColumns(nextColumns)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    lastDragEndRef.current = Date.now()
    const { active, over } = event
    const activeId = String(active.id)
    const originStatus = dragOriginStatusRef.current
    const currentSnapshot = dragColumnsRef.current ?? serverColumns

    setActiveIssueId(null)
    setActiveCardWidth(null)
    setActiveOverStatus(null)
    dragOriginStatusRef.current = null

    if (!canManage || !over) {
      dragColumnsRef.current = null
      setDragColumns(null)
      return
    }

    const overId = String(over.id)
    const activeContainer = findStatusInColumns(activeId, currentSnapshot)
    const overContainer = findStatusInColumns(overId, currentSnapshot)

    if (!activeContainer || !overContainer) {
      dragColumnsRef.current = null
      setDragColumns(null)
      return
    }

    const targetContainer = overContainer
    let nextIds: string[]

    if (activeContainer === targetContainer) {
      const targetList = currentSnapshot[targetContainer]
      nextIds = targetList.map((i) => i.id)
      if (activeId !== overId) {
        const oldIndex = targetList.findIndex((item) => item.id === activeId)
        const newIndex = targetList.findIndex((item) => item.id === overId)
        if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
          nextIds = arrayMove(targetList, oldIndex, newIndex).map((i) => i.id)
        }
      }
    } else {
      const targetItems = currentSnapshot[targetContainer].filter(
        (item) => item.id !== activeId,
      )
      const overIndex = targetItems.findIndex((item) => item.id === overId)
      const translatedRect = active.rect.current.translated
      const activeCenterY = translatedRect
        ? translatedRect.top + translatedRect.height / 2
        : null
      const isBelowOverItem =
        overIndex >= 0 &&
        activeCenterY !== null &&
        activeCenterY > over.rect.top + over.rect.height / 2
      const insertAt =
        overIndex >= 0
          ? overIndex + (isBelowOverItem ? 1 : 0)
          : targetItems.length
      nextIds = [
        ...targetItems.slice(0, insertAt).map((i) => i.id),
        activeId,
        ...targetItems.slice(insertAt).map((i) => i.id),
      ]
    }

    setOrderOverrides((prev) => {
      const next: Partial<Record<IssueStatus, string[]>> = {
        ...prev,
        [targetContainer]: nextIds,
      }
      if (originStatus && originStatus !== targetContainer && prev[originStatus]) {
        next[originStatus] = prev[originStatus]?.filter((id) => id !== activeId)
      }
      return next
    })

    if (originStatus && targetContainer !== originStatus) {
      persistStatusChange(activeId, targetContainer)
    }

    dragColumnsRef.current = null
    setDragColumns(null)
  }

  const handleDragCancel = () => {
    lastDragEndRef.current = Date.now()
    setActiveIssueId(null)
    setActiveCardWidth(null)
    setActiveOverStatus(null)
    dragOriginStatusRef.current = null
    dragColumnsRef.current = null
    setDragColumns(null)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={kanbanCollisionDetection}
      measuring={{
        droppable: {
          strategy: MeasuringStrategy.Always,
        },
      }}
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
          <div
            style={
              activeCardWidth ? { width: `${activeCardWidth}px` } : undefined
            }
            className={activeCardWidth ? undefined : 'w-[280px]'}
          >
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
