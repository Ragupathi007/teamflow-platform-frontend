import { Navigate, createBrowserRouter } from 'react-router-dom'
import { LoadingState } from '@/components/feedback/loading-state'
import { AppShell } from '@/layouts/app-shell'
import { RootLayout } from '@/layouts/root-layout'
import { ProtectedRoute } from './protected-route'
import { PublicOnlyRoute } from './public-only-route'
import { RouteErrorPage } from './route-error.page'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    hydrateFallbackElement: (
      <div className="bg-background flex min-h-svh items-center justify-center">
        <LoadingState label="Loading TeamFlow..." />
      </div>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            path: '/login',
            lazy: async () => {
              const { LoginPage } = await import(
                '@/features/auth/pages/login.page'
              )
              return { Component: LoginPage }
            },
          },
          {
            path: '/register',
            lazy: async () => {
              const { RegisterPage } = await import(
                '@/features/auth/pages/register.page'
              )
              return { Component: RegisterPage }
            },
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppShell />,
            children: [
              {
                path: '/dashboard',
                lazy: async () => {
                  const { DashboardPage } = await import('./dashboard.page')
                  return { Component: DashboardPage }
                },
              },
              {
                path: '/workspaces',
                lazy: async () => {
                  const { WorkspacesPage } = await import(
                    '@/features/workspaces/pages/workspaces.page'
                  )
                  return { Component: WorkspacesPage }
                },
              },
              {
                path: '/workspaces/:workspaceId',
                lazy: async () => {
                  const { WorkspaceDetailPage } = await import(
                    '@/features/workspaces/pages/workspace-detail.page'
                  )
                  return { Component: WorkspaceDetailPage }
                },
              },
              {
                path: '/projects',
                lazy: async () => {
                  const { ProjectsPage } = await import(
                    '@/features/projects/pages/projects.page'
                  )
                  return { Component: ProjectsPage }
                },
              },
              {
                path: '/issues',
                lazy: async () => {
                  const { IssuesPage } = await import(
                    '@/features/projects/pages/issues.page'
                  )
                  return { Component: IssuesPage }
                },
              },
              {
                path: '/notifications',
                lazy: async () => {
                  const { NotificationsPage } = await import(
                    '@/features/notifications/pages/notifications.page'
                  )
                  return { Component: NotificationsPage }
                },
              },
              {
                path: '/activity',
                lazy: async () => {
                  const { ActivityPage } = await import(
                    '@/features/activity/pages/activity.page'
                  )
                  return { Component: ActivityPage }
                },
              },
              {
                path: '/members',
                lazy: async () => {
                  const { MembersPage } = await import(
                    '@/features/workspaces/pages/members.page'
                  )
                  return { Component: MembersPage }
                },
              },
              {
                path: '/profile',
                lazy: async () => {
                  const { ProfilePage } = await import(
                    '@/features/users/pages/profile.page'
                  )
                  return { Component: ProfilePage }
                },
              },
              {
                path: '/settings',
                lazy: async () => {
                  const { ProfilePage } = await import(
                    '@/features/users/pages/profile.page'
                  )
                  return { Component: ProfilePage }
                },
              },
              {
                path: '/workspaces/:workspaceId/projects/:projectId',
                lazy: async () => {
                  const { ProjectDetailPage } = await import(
                    '@/features/projects/pages/project-detail.page'
                  )
                  return { Component: ProjectDetailPage }
                },
              },
              {
                path: '/workspaces/:workspaceId/projects/:projectId/issues',
                lazy: async () => {
                  const { ProjectIssuesPage } = await import(
                    '@/features/projects/pages/project-issues.page'
                  )
                  return { Component: ProjectIssuesPage }
                },
              },
              {
                path: '/w/:workspaceId/projects/:projectId',
                lazy: async () => {
                  const { ProjectDetailPage } = await import(
                    '@/features/projects/pages/project-detail.page'
                  )
                  return { Component: ProjectDetailPage }
                },
              },
              {
                path: '/w/:workspaceId/projects/:projectId/issues',
                lazy: async () => {
                  const { ProjectIssuesPage } = await import(
                    '@/features/projects/pages/project-issues.page'
                  )
                  return { Component: ProjectIssuesPage }
                },
              },
            ],
          },
        ],
      },
      {
        path: '/',
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: '*',
        lazy: async () => {
          const { NotFoundPage } = await import('./not-found.page')
          return { Component: NotFoundPage }
        },
      },
    ],
  },
])
