export const queryKeys = {
  currentUser: ['currentUser'] as const,
  dashboardSummary: ['dashboard-summary'] as const,
  users: (search?: string) => ['users', { search: search ?? '' }] as const,
  user: (userId: string) => ['user', userId] as const,
  workspaces: ['workspaces'] as const,
  workspace: (workspaceId: string) => ['workspace', workspaceId] as const,
  workspaceMembers: (workspaceId: string) =>
    ['workspace-members', workspaceId] as const,
  workspaceMember: (workspaceId: string, memberId: string) =>
    ['workspace-member', workspaceId, memberId] as const,
  projects: (workspaceId: string) => ['projects', workspaceId] as const,
  allProjects: (filters?: Record<string, unknown>) =>
    ['all-projects', filters ?? {}] as const,
  project: (projectId: string) => ['project', projectId] as const,
  projectMembers: (projectId: string) => ['project-members', projectId] as const,
  issues: (projectId: string, filters?: Record<string, unknown>) =>
    ['issues', projectId, filters ?? {}] as const,
  allIssues: (filters?: Record<string, unknown>) =>
    ['all-issues', filters ?? {}] as const,
  issue: (issueId: string) => ['issue', issueId] as const,
  issueComments: (issueId: string) => ['issue-comments', issueId] as const,
  notifications: (filters?: Record<string, unknown>) =>
    ['notifications', filters ?? {}] as const,
  notificationUnreadCount: ['notifications-unread-count'] as const,
  activity: (filters?: Record<string, unknown>) =>
    ['activity', filters ?? {}] as const,
} as const
