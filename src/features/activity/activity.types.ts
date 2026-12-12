export interface ActivityLogItem {
  id: string
  actorId: string
  actorName: string
  actorEmail: string
  workspaceId: string | null
  workspaceName: string | null
  projectId: string | null
  projectName: string | null
  projectKey: string | null
  entityType: string
  entityId: string
  action: string
  metadata: Record<string, unknown>
  createdAt: string
}

export interface ListActivityParams {
  workspaceId?: string
  projectId?: string
  entityType?: string
  limit?: number
  offset?: number
}
