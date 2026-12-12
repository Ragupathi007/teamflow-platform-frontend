import { Fragment } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  Bell,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  UserRound,
} from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { UserAvatar } from '@/components/common/user-avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Kbd } from '@/components/ui/kbd'
import { useCurrentUser, useLogout } from '@/features/auth/auth.hooks'
import { NotificationBellDropdown } from '@/features/notifications/notification-dropdown'
import { useProject } from '@/features/projects/projects.hooks'
import { useWorkspace } from '@/features/workspaces/workspaces.hooks'
import { toggleSidebar } from '@/store/ui-slice'

interface AppTopbarProps {
  onMobileMenuClick: () => void
  onOpenCommandPalette: () => void
  hasNewNotificationPulse?: boolean
}

function TopbarBreadcrumbs() {
  const { pathname } = useLocation()
  const params = useParams<{ workspaceId?: string; projectId?: string }>()
  const workspaceQuery = useWorkspace(params.workspaceId)
  const projectQuery = useProject(params.projectId)

  const workspaceLabel = workspaceQuery.data?.name ?? 'Workspace'
  const projectLabel = projectQuery.data
    ? `${projectQuery.data.name} (${projectQuery.data.key})`
    : 'Project'

  const crumbs: { label: string; to?: string }[] = []

  if (pathname.startsWith('/dashboard')) {
    crumbs.push({ label: 'Dashboard' })
  } else if (pathname === '/workspaces') {
    crumbs.push({ label: 'Workspaces' })
  } else if (pathname === '/projects') {
    crumbs.push({ label: 'Projects' })
  } else if (pathname === '/issues') {
    crumbs.push({ label: 'Issues' })
  } else if (pathname === '/notifications') {
    crumbs.push({ label: 'Notifications' })
  } else if (pathname === '/activity') {
    crumbs.push({ label: 'Activity' })
  } else if (pathname === '/members') {
    crumbs.push({ label: 'Team & Members' })
  } else if (
    pathname.startsWith('/workspaces/') ||
    pathname.startsWith('/w/')
  ) {
    crumbs.push({ label: 'Workspaces', to: '/workspaces' })
    if (params.workspaceId) {
      crumbs.push({
        label: workspaceLabel,
        to: `/workspaces/${params.workspaceId}`,
      })
    }
    if (params.projectId && params.workspaceId) {
      crumbs.push({
        label: projectLabel,
        to: `/workspaces/${params.workspaceId}/projects/${params.projectId}`,
      })
    }
    if (pathname.endsWith('/issues')) {
      crumbs.push({ label: 'Issues' })
    }
  } else if (
    pathname.startsWith('/profile') ||
    pathname.startsWith('/settings')
  ) {
    crumbs.push({ label: 'Profile & Settings' })
  } else {
    crumbs.push({ label: 'TeamFlow' })
  }

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <Fragment key={`${crumb.label}-${index}`}>
              {index > 0 ? <BreadcrumbSeparator /> : null}
              <BreadcrumbItem className="min-w-0">
                {isLast || !crumb.to ? (
                  <BreadcrumbPage className="text-foreground truncate font-semibold">
                    {crumb.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    asChild
                    className="text-muted-foreground hover:text-foreground truncate transition-colors"
                  >
                    <Link to={crumb.to}>{crumb.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export function AppTopbar({
  onMobileMenuClick,
  onOpenCommandPalette,
  hasNewNotificationPulse = false,
}: AppTopbarProps) {
  const dispatch = useAppDispatch()
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen)
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()

  return (
    <header className="border-border bg-surface/92 supports-[backdrop-filter]:bg-surface/85 flex h-15 shrink-0 items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5">
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground md:hidden"
          onClick={onMobileMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground hidden md:inline-flex"
          onClick={() => dispatch(toggleSidebar())}
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? (
            <PanelLeftClose className="size-4" />
          ) : (
            <PanelLeftOpen className="size-4" />
          )}
        </Button>

        <TopbarBreadcrumbs />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenCommandPalette}
          className="text-muted-foreground bg-surface-subtle hover:bg-surface hidden h-8.5 w-56 justify-between px-3 font-normal sm:inline-flex lg:w-64"
        >
          <span className="flex items-center gap-2">
            <Search className="size-3.5" aria-hidden="true" />
            <span>Search or jump...</span>
          </span>
          <Kbd>⌘K</Kbd>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onOpenCommandPalette}
          className="text-muted-foreground hover:text-foreground sm:hidden"
          aria-label="Quick navigation"
        >
          <Search className="size-4" />
        </Button>

        {/* Notifications Bell Dropdown */}
        <NotificationBellDropdown hasNewPulse={hasNewNotificationPulse} />

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="hover:bg-surface-subtle h-9 gap-2 rounded-full pr-2.5 pl-1.5"
            >
              <UserAvatar name={user?.name ?? '?'} size="sm" />
              <span className="text-foreground hidden max-w-28 truncate text-xs font-semibold md:inline">
                {user?.name ?? 'Account'}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="py-2">
              <div className="text-foreground truncate font-semibold">
                {user?.name}
              </div>
              <div className="text-muted-foreground truncate text-xs font-normal">
                {user?.email}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/notifications">
                <Bell />
                Notifications
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/profile">
                <UserRound />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
            >
              <LogOut />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
