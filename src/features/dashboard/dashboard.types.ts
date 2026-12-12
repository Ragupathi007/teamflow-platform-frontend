export interface DashboardCounts {
  totalWorkspaces: number
  totalProjects: number
  totalIssues: number
  openIssues: number
  inProgressIssues: number
  completedIssues: number
}

export interface DashboardStatusItem {
  status: 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done'
  count: number
}

export interface DashboardPriorityItem {
  priority: 'lowest' | 'low' | 'medium' | 'high' | 'highest'
  count: number
}

export interface DashboardProjectProgress {
  id: string
  workspaceId: string
  workspaceName: string
  name: string
  key: string
  totalIssues: number
  completedIssues: number
  inProgressIssues: number
  openIssues: number
  progressPercent: number
  updatedAt: string
}

export interface DashboardRecentIssue {
  id: string
  projectId: string
  workspaceId: string
  projectKey: string
  projectName: string
  issueNumber: number
  title: string
  status: 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done'
  priority: 'lowest' | 'low' | 'medium' | 'high' | 'highest'
  type: 'task' | 'bug' | 'story' | 'epic'
  assigneeId: string | null
  assigneeName: string | null
  updatedAt: string
}

export interface DashboardActivityItem {
  id: string
  actorId: string
  actorName: string
  workspaceId: string | null
  workspaceName: string | null
  projectId: string | null
  projectName: string | null
  entityType: string
  entityId: string
  action: string
  metadata: Record<string, unknown>
  createdAt: string
}

export interface DashboardNotificationItem {
  id: string
  type: string
  title: string
  message: string
  entityType: string
  entityId: string
  isRead: boolean
  createdAt: string
  readAt: string | null
}

export interface DashboardSummary {
  counts: DashboardCounts
  statusDistribution: DashboardStatusItem[]
  priorityDistribution: DashboardPriorityItem[]
  projectProgress: DashboardProjectProgress[]
  recentIssues: DashboardRecentIssue[]
  recentActivities: DashboardActivityItem[]
  recentNotifications: DashboardNotificationItem[]
  unreadNotificationCount: number
}
