import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import {
  createProjectRequest,
  deleteProjectRequest,
  getAllProjectsRequest,
  getProjectRequest,
  getWorkspaceProjectsRequest,
  updateProjectRequest,
} from './projects.api'
import type { CreateProjectRequest, UpdateProjectRequest } from './projects.types'

export type ProjectListParams = {
  workspaceId?: string
  search?: string
  sortBy?: 'createdAt' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export function useAllProjects(
  params: ProjectListParams = { limit: 100, offset: 0 },
) {
  return useQuery({
    queryKey: queryKeys.allProjects(params as Record<string, unknown>),
    queryFn: () => getAllProjectsRequest(params),
    staleTime: 60_000,
  })
}

export function useWorkspaceProjects(
  workspaceId: string | undefined,
  params: ProjectListParams = { limit: 100, offset: 0 },
) {
  return useQuery({
    queryKey: [...queryKeys.projects(workspaceId ?? ''), params],
    queryFn: () => {
      if (!workspaceId) {
        throw new Error('Workspace ID is required')
      }
      return getWorkspaceProjectsRequest(workspaceId, params)
    },
    enabled: Boolean(workspaceId),
    staleTime: 60_000,
  })
}

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.project(projectId ?? ''),
    queryFn: () => {
      if (!projectId) {
        throw new Error('Project ID is required')
      }
      return getProjectRequest(projectId)
    },
    enabled: Boolean(projectId),
    retry: false,
    staleTime: 60_000,
  })
}

export function useCreateProject(workspaceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateProjectRequest) =>
      createProjectRequest(workspaceId, payload),
    onSuccess: (project) => {
      queryClient.setQueryData(queryKeys.project(project.id), project)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.projects(workspaceId),
      })
      void queryClient.invalidateQueries({ queryKey: ['all-projects'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.workspaces })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary })
      toast.success('Project created successfully')
    },
  })
}

export function useUpdateProject(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateProjectRequest) =>
      updateProjectRequest(projectId, payload),
    onSuccess: (project) => {
      queryClient.setQueryData(queryKeys.project(project.id), project)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.projects(workspaceId),
      })
      void queryClient.invalidateQueries({ queryKey: ['all-projects'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary })
      toast.success('Project updated successfully')
    },
  })
}

export function useDeleteProject(workspaceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (projectId: string) => deleteProjectRequest(projectId),
    onSuccess: (_data, projectId) => {
      queryClient.removeQueries({ queryKey: queryKeys.project(projectId) })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.projects(workspaceId),
      })
      void queryClient.invalidateQueries({ queryKey: ['all-projects'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.workspaces })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary })
      toast.success('Project deleted successfully')
    },
  })
}
