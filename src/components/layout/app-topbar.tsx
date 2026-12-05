import { Fragment } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  Bell,
  Check,
  LogOut,
  Menu,
  Monitor,
  Moon,
  PanelLeft,
  Search,
  Sun,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useCurrentUser, useLogout } from '@/features/auth/auth.hooks'
import { useProject } from '@/features/projects/projects.hooks'
import { useWorkspace } from '@/features/workspaces/workspaces.hooks'
import { setTheme, toggleSidebar, type Theme } from '@/store/ui-slice'

interface AppTopbarProps {
  onMobileMenuClick: () => void
  onOpenCommandPalette: () => void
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
    crumbs.push({ label: 'For you' })
  } else if (pathname === '/workspaces') {
    crumbs.push({ label: 'Workspaces' })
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
  } else if (pathname.startsWith('/profile')) {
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
                  <BreadcrumbPage className="truncate font-medium">
                    {crumb.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild className="truncate">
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
}: AppTopbarProps) {
  const dispatch = useAppDispatch()
  const theme = useAppSelector((state) => state.ui.theme)
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()

  const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ]

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/90 flex h-13 shrink-0 items-center justify-between gap-3 border-b px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={onMobileMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          className="hidden md:inline-flex"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="size-4" />
        </Button>

        <TopbarBreadcrumbs />
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenCommandPalette}
          className="text-muted-foreground hidden h-8 w-56 justify-between px-2.5 font-normal sm:inline-flex lg:w-64"
        >
          <span className="flex items-center gap-2">
            <Search className="size-3.5" aria-hidden="true" />
            <span>Quick jump...</span>
          </span>
          <Kbd>⌘K</Kbd>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onOpenCommandPalette}
          className="sm:hidden"
          aria-label="Quick navigation"
        >
          <Search className="size-4" />
        </Button>

        {/* Notifications Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Notifications"
            >
              <Bell className="size-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <span className="text-sm font-semibold">Notifications</span>
              <span className="text-muted-foreground text-xs">Inbox</span>
            </div>
            <div className="px-4 py-8 text-center">
              <div className="bg-muted text-muted-foreground mx-auto mb-2.5 flex size-9 items-center justify-center rounded-full">
                <Bell className="size-4" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium">You&apos;re all caught up</p>
              <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                Real-time notification streams are not configured on this
                server yet.
              </p>
            </div>
          </PopoverContent>
        </Popover>

        {/* Theme Switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="relative"
              aria-label="Change theme"
            >
              <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuLabel className="text-xs">Appearance</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {themeOptions.map(({ value, label, icon: Icon }) => (
              <DropdownMenuItem
                key={value}
                onSelect={() => dispatch(setTheme(value))}
              >
                <Icon />
                <span>{label}</span>
                {theme === value ? <Check className="ml-auto size-3.5" /> : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 gap-2 px-1.5">
              <UserAvatar
                name={user?.name ?? '?'}
                size="sm"
                shape="rounded"
                className="size-6 text-[10px]"
              />
              <span className="hidden max-w-28 truncate text-sm font-medium md:inline">
                {user?.name ?? 'Account'}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="truncate font-medium">{user?.name}</div>
              <div className="text-muted-foreground truncate text-xs font-normal">
                {user?.email}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile">
                <UserRound />
                Profile &amp; Settings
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
