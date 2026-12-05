import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import {
  createIssueRequest,
  deleteIssueRequest,
  getIssueRequest,
  getProjectIssuesRequest,
  updateIssueRequest,
} from './issues.api'
import type { CreateIssueRequest, IssueFilters, UpdateIssueRequest } from './issues.types'

export function useProjectIssues(projectId: string | undefined, filters: IssueFilters = {}) {
  return useQuery({
    queryKey: queryKeys.issues(projectId ?? '', filters as Record<string, unknown>),
    queryFn: () => {
      if (!projectId) throw new Error('Project ID is required')
      return getProjectIssuesRequest(projectId, filters)
    },
    enabled: Boolean(projectId),
    staleTime: 30_000,
  })
}

export function useIssue(issueId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.issue(issueId ?? ''),
    queryFn: () => {
      if (!issueId) throw new Error('Issue ID is required')
      return getIssueRequest(issueId)
    },
    enabled: Boolean(issueId),
    retry: false,
    staleTime: 30_000,
  })
}

export function useCreateIssue(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateIssueRequest) => createIssueRequest(projectId, payload),
    onSuccess: (issue) => {
      queryClient.setQueryData(queryKeys.issue(issue.id), issue)
      void queryClient.invalidateQueries({ queryKey: ['issues', projectId] })
      toast.success('Issue created successfully')
    },
  })
}

export function useUpdateIssue(projectId: string, issueId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateIssueRequest) => updateIssueRequest(issueId, payload),
    onSuccess: (issue) => {
      queryClient.setQueryData(queryKeys.issue(issue.id), issue)
      void queryClient.invalidateQueries({ queryKey: ['issues', projectId] })
      toast.success('Issue updated successfully')
    },
  })
}

export function useDeleteIssue(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (issueId: string) => deleteIssueRequest(issueId),
    onSuccess: (_data, issueId) => {
      queryClient.removeQueries({ queryKey: queryKeys.issue(issueId) })
      void queryClient.invalidateQueries({ queryKey: ['issues', projectId] })
      toast.success('Issue deleted successfully')
    },
  })
}
