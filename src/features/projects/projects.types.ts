export interface Project {
  id: string
  workspaceId: string
  name: string
  key: string
  description: string | null
  createdBy: string
  createdAt: string
  updatedAt: string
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
