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

export interface IssueFilters {
  status?: IssueStatus | 'all'
  type?: IssueType | 'all'
  priority?: IssuePriority | 'all'
  assigneeId?: string | 'all'
  search?: string
  limit?: number
  offset?: number
}
