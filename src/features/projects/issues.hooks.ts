import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { toApiError } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import {
  createIssueRequest,
  deleteIssueRequest,
  getAllIssuesRequest,
  getIssueRequest,
  getProjectIssuesRequest,
  updateIssueRequest,
} from './issues.api'
import type {
  CreateIssueRequest,
  GlobalIssue,
  Issue,
  IssueFilters,
  IssueStatus,
  UpdateIssueRequest,
} from './issues.types'

export function useAllIssues(filters: IssueFilters = {}) {
  return useQuery({
    queryKey: queryKeys.allIssues(filters as Record<string, unknown>),
    queryFn: () => getAllIssuesRequest(filters),
    staleTime: 30_000,
  })
}

export function useProjectIssues(
  projectId: string | undefined,
  filters: IssueFilters = {},
) {
  return useQuery({
    queryKey: queryKeys.issues(
      projectId ?? '',
      filters as Record<string, unknown>,
    ),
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
    mutationFn: (payload: CreateIssueRequest) =>
      createIssueRequest(projectId, payload),
    onSuccess: (issue) => {
      queryClient.setQueryData(queryKeys.issue(issue.id), issue)
      void queryClient.invalidateQueries({ queryKey: ['issues', projectId] })
      void queryClient.invalidateQueries({ queryKey: ['all-issues'] })
      void queryClient.invalidateQueries({ queryKey: ['all-projects'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary })
      toast.success('Issue created')
    },
  })
}

export function useUpdateIssue(projectId: string, issueId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateIssueRequest) =>
      updateIssueRequest(issueId, payload),
    onSuccess: (issue) => {
      queryClient.setQueryData(queryKeys.issue(issue.id), issue)
      void queryClient.invalidateQueries({ queryKey: ['issues', projectId] })
      void queryClient.invalidateQueries({ queryKey: ['all-issues'] })
      void queryClient.invalidateQueries({ queryKey: ['all-projects'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary })
      void queryClient.invalidateQueries({ queryKey: ['activity'] })
      toast.success('Issue updated')
    },
  })
}

interface MoveIssueStatusContext {
  previousProjectLists: Array<[readonly unknown[], Issue[] | undefined]>
  previousGlobalLists: Array<[readonly unknown[], GlobalIssue[] | undefined]>
  previousIssue: Issue | undefined
}

export function useUpdateIssueStatus(projectId?: string) {
  const queryClient = useQueryClient()

  return useMutation<
    Issue,
    unknown,
    { issueId: string; status: IssueStatus },
    MoveIssueStatusContext
  >({
    mutationFn: ({ issueId, status }) =>
      updateIssueRequest(issueId, { status }),
    onMutate: async ({ issueId, status }) => {
      await queryClient.cancelQueries({ queryKey: ['issues'] })
      await queryClient.cancelQueries({ queryKey: ['all-issues'] })
      await queryClient.cancelQueries({ queryKey: queryKeys.issue(issueId) })

      const previousProjectLists = queryClient.getQueriesData<Issue[]>({
        queryKey: projectId ? ['issues', projectId] : ['issues'],
      })
      const previousGlobalLists = queryClient.getQueriesData<GlobalIssue[]>({
        queryKey: ['all-issues'],
      })
      const previousIssue = queryClient.getQueryData<Issue>(
        queryKeys.issue(issueId),
      )

      const nowIso = new Date().toISOString()

      for (const [key, list] of previousProjectLists) {
        if (!Array.isArray(list)) continue
        queryClient.setQueryData<Issue[]>(
          key,
          list.map((item) =>
            item.id === issueId ? { ...item, status, updatedAt: nowIso } : item,
          ),
        )
      }

      for (const [key, list] of previousGlobalLists) {
        if (!Array.isArray(list)) continue
        queryClient.setQueryData<GlobalIssue[]>(
          key,
          list.map((item) =>
            item.id === issueId ? { ...item, status, updatedAt: nowIso } : item,
          ),
        )
      }

      if (previousIssue) {
        queryClient.setQueryData<Issue>(queryKeys.issue(issueId), {
          ...previousIssue,
          status,
          updatedAt: nowIso,
        })
      }

      return { previousProjectLists, previousGlobalLists, previousIssue }
    },
    onError: (error, variables, context) => {
      if (context) {
        for (const [key, list] of context.previousProjectLists) {
          queryClient.setQueryData(key, list)
        }
        for (const [key, list] of context.previousGlobalLists) {
          queryClient.setQueryData(key, list)
        }
        if (context.previousIssue) {
          queryClient.setQueryData(
            queryKeys.issue(variables.issueId),
            context.previousIssue,
          )
        }
      }
      toast.error(toApiError(error).message)
    },
    onSuccess: (updatedIssue) => {
      queryClient.setQueryData(queryKeys.issue(updatedIssue.id), updatedIssue)
      const currentProjectLists = queryClient.getQueriesData<Issue[]>({
        queryKey: projectId ? ['issues', projectId] : ['issues'],
      })
      for (const [key, list] of currentProjectLists) {
        if (!Array.isArray(list)) continue
        queryClient.setQueryData<Issue[]>(
          key,
          list.map((item) =>
            item.id === updatedIssue.id ? updatedIssue : item,
          ),
        )
      }
      const currentGlobalLists = queryClient.getQueriesData<GlobalIssue[]>({
        queryKey: ['all-issues'],
      })
      for (const [key, list] of currentGlobalLists) {
        if (!Array.isArray(list)) continue
        queryClient.setQueryData<GlobalIssue[]>(
          key,
          list.map((item) =>
            item.id === updatedIssue.id
              ? { ...item, ...updatedIssue }
              : item,
          ),
        )
      }
    },
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['issues'] })
      void queryClient.invalidateQueries({ queryKey: ['all-issues'] })
      void queryClient.invalidateQueries({ queryKey: ['all-projects'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary })
      void queryClient.invalidateQueries({ queryKey: ['activity'] })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.issue(variables.issueId),
      })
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
      void queryClient.invalidateQueries({ queryKey: ['all-issues'] })
      void queryClient.invalidateQueries({ queryKey: ['all-projects'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary })
      void queryClient.invalidateQueries({ queryKey: ['activity'] })
      toast.success('Issue deleted')
    },
  })
}
