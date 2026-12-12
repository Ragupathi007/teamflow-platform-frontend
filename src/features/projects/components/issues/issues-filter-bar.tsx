import { ArrowUpDown, RotateCcw, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { WorkspaceWithRole } from '@/features/workspaces/workspaces.types'
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  ISSUE_TYPES,
} from '../../issues.constants'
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
import type { Project } from '../../projects.types'

interface IssuesFilterBarProps {
  searchInput: string
  onSearchChange: (value: string) => void
  filters: IssueFilters
  onFiltersChange: (next: IssueFilters) => void
  onResetFilters: () => void
  workspaces?: WorkspaceWithRole[]
  projects?: Project[]
  members?: ProjectMember[]
}

const SORT_OPTIONS: {
  value: `${IssueSortBy}:${SortOrder}`
  label: string
}[] = [
  { value: 'updatedAt:desc', label: 'Updated (Newest)' },
  { value: 'updatedAt:asc', label: 'Updated (Oldest)' },
  { value: 'createdAt:desc', label: 'Created (Newest)' },
  { value: 'createdAt:asc', label: 'Created (Oldest)' },
  { value: 'priority:desc', label: 'Priority (Highest)' },
  { value: 'priority:asc', label: 'Priority (Lowest)' },
]

export function IssuesFilterBar({
  searchInput,
  onSearchChange,
  filters,
  onFiltersChange,
  onResetFilters,
  workspaces,
  projects,
  members = [],
}: IssuesFilterBarProps) {
  const sortValue = `${filters.sortBy ?? 'updatedAt'}:${filters.sortOrder ?? 'desc'}`

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    (filters.workspaceId && filters.workspaceId !== 'all') ||
    (filters.projectId && filters.projectId !== 'all') ||
    (filters.status && filters.status !== 'all') ||
    (filters.type && filters.type !== 'all') ||
    (filters.priority && filters.priority !== 'all') ||
    (filters.assigneeId && filters.assigneeId !== 'all') ||
    (filters.reporterId && filters.reporterId !== 'all') ||
    (filters.sortBy && filters.sortBy !== 'updatedAt') ||
    (filters.sortOrder && filters.sortOrder !== 'desc')

  return (
    <div className="border-border bg-surface mb-4 flex flex-col gap-2.5 rounded-lg border p-3 shadow-[var(--shadow-card)] xl:flex-row xl:items-center xl:justify-between">
      {/* Search + Primary Filters */}
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative min-w-[210px] flex-1 sm:max-w-[280px]">
          <Search
            className="text-muted-foreground absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search issues..."
            aria-label="Search issues"
            className="h-8.5 pr-8 pl-8.5 text-sm"
          />
          {searchInput ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        {workspaces && workspaces.length > 0 ? (
          <Select
            value={filters.workspaceId ?? 'all'}
            onValueChange={(v) =>
              onFiltersChange({ ...filters, workspaceId: v, projectId: 'all' })
            }
          >
            <SelectTrigger
              className="h-8.5 w-[160px] text-xs"
              aria-label="Filter by workspace"
            >
              <SelectValue placeholder="All workspaces" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All workspaces</SelectItem>
              {workspaces.map((ws) => (
                <SelectItem key={ws.id} value={ws.id}>
                  {ws.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}

        {projects ? (
          <Select
            value={filters.projectId ?? 'all'}
            onValueChange={(v) =>
              onFiltersChange({ ...filters, projectId: v })
            }
          >
            <SelectTrigger
              className="h-8.5 w-[165px] text-xs"
              aria-label="Filter by project"
            >
              <SelectValue placeholder="All projects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All projects</SelectItem>
              {projects.map((proj) => (
                <SelectItem key={proj.id} value={proj.id}>
                  {proj.key} · {proj.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}

        <Select
          value={filters.status ?? 'all'}
          onValueChange={(v) =>
            onFiltersChange({ ...filters, status: v as IssueStatus | 'all' })
          }
        >
          <SelectTrigger
            className="h-8.5 w-[130px] text-xs"
            aria-label="Filter by status"
          >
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

        <Select
          value={filters.priority ?? 'all'}
          onValueChange={(v) =>
            onFiltersChange({
              ...filters,
              priority: v as IssuePriority | 'all',
            })
          }
        >
          <SelectTrigger
            className="h-8.5 w-[130px] text-xs"
            aria-label="Filter by priority"
          >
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

        <Select
          value={filters.type ?? 'all'}
          onValueChange={(v) =>
            onFiltersChange({ ...filters, type: v as IssueType | 'all' })
          }
        >
          <SelectTrigger
            className="h-8.5 w-[120px] text-xs"
            aria-label="Filter by type"
          >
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

        {members.length > 0 ? (
          <Select
            value={filters.assigneeId ?? 'all'}
            onValueChange={(v) =>
              onFiltersChange({ ...filters, assigneeId: v })
            }
          >
            <SelectTrigger
              className="h-8.5 w-[145px] text-xs"
              aria-label="Filter by assignee"
            >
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
        ) : null}
      </div>

      {/* Right Sort & Clear Controls */}
      <div className="flex shrink-0 items-center justify-between gap-2 xl:justify-end">
        <Select
          value={sortValue}
          onValueChange={(val) => {
            const [sortBy, sortOrder] = val.split(':') as [
              IssueSortBy,
              SortOrder,
            ]
            onFiltersChange({ ...filters, sortBy, sortOrder })
          }}
        >
          <SelectTrigger
            className="h-8.5 w-[170px] text-xs"
            aria-label="Sort issues"
          >
            <span className="flex items-center gap-1.5 truncate">
              <ArrowUpDown className="text-muted-foreground size-3.5 shrink-0" />
              <SelectValue />
            </span>
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground h-8.5 px-2.5 text-xs"
            onClick={onResetFilters}
          >
            <RotateCcw className="size-3.5" />
            Clear
          </Button>
        ) : null}
      </div>
    </div>
  )
}
