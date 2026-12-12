import { KanbanSquare, List, RotateCcw, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type {
  IssueFilters,
  IssuePriority,
  IssueSortBy,
  IssueStatus,
  IssueType,
  SortOrder,
} from '../../issues.types'
import { formatIssueLabel } from '../../issues.utils'
import type { ProjectMember } from '../../project-members.types'
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  ISSUE_TYPES,
} from '../../issues.constants'

export type IssuesViewMode = 'board' | 'list'

interface IssuesFilterBarProps {
  viewMode: IssuesViewMode
  onViewModeChange: (mode: IssuesViewMode) => void
  searchInput: string
  onSearchChange: (value: string) => void
  filters: IssueFilters
  onFiltersChange: (next: IssueFilters) => void
  onResetFilters: () => void
  members: ProjectMember[]
}

export function IssuesFilterBar({
  viewMode,
  onViewModeChange,
  searchInput,
  onSearchChange,
  filters,
  onFiltersChange,
  onResetFilters,
  members,
}: IssuesFilterBarProps) {
  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    (filters.status && filters.status !== 'all') ||
    (filters.type && filters.type !== 'all') ||
    (filters.priority && filters.priority !== 'all') ||
    (filters.assigneeId && filters.assigneeId !== 'all') ||
    (filters.reporterId && filters.reporterId !== 'all') ||
    (filters.sortBy && filters.sortBy !== 'createdAt') ||
    (filters.sortOrder && filters.sortOrder !== 'desc')

  return (
    <div className="bg-card mb-4 flex flex-col gap-3 rounded-lg border p-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search
            className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search issues..."
            aria-label="Search issues"
            className="h-8 pr-7 pl-8 text-sm"
          />
          {searchInput ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        {/* Status filter */}
        <Select
          value={filters.status ?? 'all'}
          onValueChange={(v) =>
            onFiltersChange({ ...filters, status: v as IssueStatus | 'all' })
          }
        >
          <SelectTrigger className="h-8 w-[135px] text-xs" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {ISSUE_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {formatIssueLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Type filter */}
        <Select
          value={filters.type ?? 'all'}
          onValueChange={(v) =>
            onFiltersChange({ ...filters, type: v as IssueType | 'all' })
          }
        >
          <SelectTrigger className="h-8 w-[125px] text-xs" aria-label="Filter by type">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {ISSUE_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {formatIssueLabel(t)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Priority filter */}
        <Select
          value={filters.priority ?? 'all'}
          onValueChange={(v) =>
            onFiltersChange({
              ...filters,
              priority: v as IssuePriority | 'all',
            })
          }
        >
          <SelectTrigger className="h-8 w-[135px] text-xs" aria-label="Filter by priority">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            {ISSUE_PRIORITIES.map((p) => (
              <SelectItem key={p} value={p}>
                {formatIssueLabel(p)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Assignee filter */}
        <Select
          value={filters.assigneeId ?? 'all'}
          onValueChange={(v) =>
            onFiltersChange({ ...filters, assigneeId: v })
          }
        >
          <SelectTrigger className="h-8 w-[155px] text-xs" aria-label="Filter by assignee">
            <SelectValue placeholder="Assignee" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All assignees</SelectItem>
            {members.map((m) => (
              <SelectItem key={m.userId} value={m.userId}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Reporter filter */}
        <Select
          value={filters.reporterId ?? 'all'}
          onValueChange={(v) =>
            onFiltersChange({ ...filters, reporterId: v })
          }
        >
          <SelectTrigger className="h-8 w-[155px] text-xs" aria-label="Filter by reporter">
            <SelectValue placeholder="Reporter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All reporters</SelectItem>
            {members.map((m) => (
              <SelectItem key={`r-${m.userId}`} value={m.userId}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.sortBy ?? 'createdAt'}
          onValueChange={(v) => onFiltersChange({ ...filters, sortBy: v as IssueSortBy })}
        >
          <SelectTrigger className="h-8 w-[140px] text-xs" aria-label="Sort by">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt">Created date</SelectItem>
            <SelectItem value="updatedAt">Updated date</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.sortOrder ?? 'desc'}
          onValueChange={(v) => onFiltersChange({ ...filters, sortOrder: v as SortOrder })}
        >
          <SelectTrigger className="h-8 w-[120px] text-xs" aria-label="Sort order">
            <SelectValue placeholder="Order" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desc">Descending</SelectItem>
            <SelectItem value="asc">Ascending</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2.5 text-xs"
            onClick={onResetFilters}
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        ) : null}
      </div>

      {/* View Switcher (Kanban default vs List) */}
      <div className="flex shrink-0 items-center justify-end">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={viewMode}
          onValueChange={(value) => {
            if (value === 'board' || value === 'list') {
              onViewModeChange(value)
            }
          }}
          aria-label="Issue view mode"
        >
          <ToggleGroupItem value="board" aria-label="Kanban board view">
            <KanbanSquare className="size-3.5" />
            <span>Board</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List table view">
            <List className="size-3.5" />
            <span>List</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  )
}
