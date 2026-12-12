import type { WorkspaceRole } from '@/features/workspaces/workspaces.types'

export interface Project {
  id: string
  workspaceId: string
  name: string
  key: string
  description: string | null
  createdBy: string
  createdAt: string
  updatedAt: string
  workspaceName?: string
  workspaceSlug?: string
  workspaceRole?: WorkspaceRole
  totalIssues?: number
  completedIssues?: number
  memberCount?: number
}

export interface CreateProjectRequest {
  name: string
  key: string
  description?: string
}

export interface UpdateProjectRequest {
  name?: string
  key?: string
  description?: string | null
}
