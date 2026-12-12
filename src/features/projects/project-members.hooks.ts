import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import {
  addProjectMemberRequest,
  getProjectMembersRequest,
  removeProjectMemberRequest,
  updateProjectMemberRequest,
} from './project-members.api'
import type {
  AddProjectMemberRequest,
  UpdateProjectMemberRequest,
} from './project-members.types'

export type ProjectMemberListParams = {
  search?: string
  role?: 'lead' | 'admin' | 'member' | 'viewer'
  sortBy?: 'joinedAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export function useProjectMembers(projectId: string | undefined, params: ProjectMemberListParams = { limit: 100, offset: 0 }) {
  return useQuery({
    queryKey: [...queryKeys.projectMembers(projectId ?? ''), params],
    queryFn: () => {
      if (!projectId) throw new Error('Project ID is required')
      return getProjectMembersRequest(projectId, params)
    },
    enabled: Boolean(projectId),
    retry: false,
    staleTime: 60_000,
  })
}

export function useAddProjectMember(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: AddProjectMemberRequest) =>
      addProjectMemberRequest(projectId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.projectMembers(projectId) })
      toast.success('Project member added successfully')
    },
  })
}

export function useUpdateProjectMember(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ memberId, payload }: { memberId: string; payload: UpdateProjectMemberRequest }) =>
      updateProjectMemberRequest(projectId, memberId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.projectMembers(projectId) })
      toast.success('Project member role updated successfully')
    },
  })
}

export function useRemoveProjectMember(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (memberId: string) => removeProjectMemberRequest(projectId, memberId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.projectMembers(projectId) })
      toast.success('Project member removed successfully')
    },
  })
}
