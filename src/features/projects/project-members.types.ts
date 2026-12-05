export type ProjectMemberRole = 'lead' | 'admin' | 'member' | 'viewer'

export interface ProjectMember {
  id: string
  projectId: string
  userId: string
  name: string
  email: string
  role: ProjectMemberRole
  joinedAt: string
}

export interface AddProjectMemberRequest {
  email: string
  role: ProjectMemberRole
}

export interface UpdateProjectMemberRequest {
  role: ProjectMemberRole
}
