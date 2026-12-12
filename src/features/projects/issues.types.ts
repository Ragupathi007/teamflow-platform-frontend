export type IssueType = 'task' | 'bug' | 'story' | 'epic'
export type IssueStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done'
export type IssuePriority = 'lowest' | 'low' | 'medium' | 'high' | 'highest'

export interface Issue {
  id: string
  projectId: string
  issueNumber: number
  title: string
  description: string | null
  type: IssueType
  status: IssueStatus
  priority: IssuePriority
  reporterId: string
  assigneeId: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateIssueRequest {
  title: string
  description?: string | null
  type?: IssueType
  status?: IssueStatus
  priority?: IssuePriority
  assigneeId?: string | null
}

export interface UpdateIssueRequest {
  title?: string
  description?: string | null
  type?: IssueType
  status?: IssueStatus
  priority?: IssuePriority
  assigneeId?: string | null
}

export type IssueSortBy = 'createdAt' | 'updatedAt' | 'priority'
export type SortOrder = 'asc' | 'desc'

export interface IssueFilters {
  status?: IssueStatus | 'all'
  type?: IssueType | 'all'
  priority?: IssuePriority | 'all'
  assigneeId?: string | 'all'
  reporterId?: string | 'all'
  search?: string
  sortBy?: IssueSortBy
  sortOrder?: SortOrder
  limit?: number
  offset?: number
}
