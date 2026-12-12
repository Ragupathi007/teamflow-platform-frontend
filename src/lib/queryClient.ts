import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api-error'

const RETRYABLE_STATUSES = new Set([408, 429, 502, 503, 504])

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status > 0) {
          if (!RETRYABLE_STATUSES.has(error.status)) {
            return false
          }
        }

        return failureCount < 1
      },
    },
    mutations: {
      retry: false,
    },
  },
})
