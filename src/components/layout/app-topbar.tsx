import { Link, useLocation, useParams } from 'react-router-dom'
import { Bell, ChevronRight, LogOut, Menu, Search, UserRound } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useCurrentUser, useLogout } from '@/features/auth/auth.hooks'
import { getInitials } from '@/lib/initials'

function Breadcrumbs() {
  const { pathname } = useLocation()
  const params = useParams()
  const parts: { label: string; to?: string }[] = []
  if (pathname.startsWith('/dashboard')) parts.push({ label: 'For you' })
  else if (pathname === '/workspaces') parts.push({ label: 'Workspaces' })
  else if (pathname.startsWith('/workspaces')) {
    parts.push({ label: 'Workspaces', to: '/workspaces' })
    if (params.workspaceId) parts.push({ label: 'Workspace', to: `/workspaces/${params.workspaceId}` })
    if (params.projectId) parts.push({ label: 'Project', to: `/workspaces/${params.workspaceId}/projects/${params.projectId}` })
    if (pathname.endsWith('/issues')) parts.push({ label: 'Issues' })
  } else if (pathname.startsWith('/profile')) parts.push({ label: 'Profile' })
  else if (pathname.startsWith('/w/')) {
    parts.push({ label: 'Workspaces', to: '/workspaces' })
    parts.push({ label: 'Project' })
    if (pathname.endsWith('/issues')) parts.push({ label: 'Issues' })
  } else parts.push({ label: 'TeamFlow' })

  return (
    <div className="flex min-w-0 items-center gap-1.5 text-sm">
      {parts.map((p, i) => (
        <div key={`${p.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
          {i > 0 ? <ChevronRight className="text-muted-foreground size-3.5 shrink-0" /> : null}
          {p.to && i < parts.length - 1 ? (
            <Link to={p.to} className="text-muted-foreground hover:text-foreground truncate hover:underline">{p.label}</Link>
          ) : (
            <span className={i === parts.length - 1 ? 'truncate font-medium text-foreground' : 'text-muted-foreground truncate'}>{p.label}</span>
          )}
        </div>
      ))}
    </div>
  )
}

export function AppTopbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/90 sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick} aria-label="Open menu">
          <Menu className="size-4" />
        </Button>
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <div className="text-muted-foreground hidden h-9 w-72 items-center gap-2 rounded-md border bg-muted/40 px-3 text-sm lg:flex">
          <Search className="size-4" />
          <span>Search</span>
          <span className="ml-auto rounded border bg-background px-1.5 py-0.5 text-[10px]">Soon</span>
        </div>
        <Button variant="ghost" size="icon" aria-label="Notifications" disabled title="Notifications coming soon">
          <Bell className="size-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-9 gap-2 px-1.5 sm:px-2">
              <Avatar className="size-7 rounded-md">
                <AvatarFallback className="rounded-md text-[11px]">{user ? getInitials(user.name) : '?'}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-32 truncate text-sm md:inline">{user?.name ?? 'Account'}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="truncate font-medium">{user?.name}</div>
              <div className="text-muted-foreground truncate text-xs font-normal">{user?.email}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link to="/profile"><UserRound className="mr-2 size-4" />Profile</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending}>
              <LogOut className="mr-2 size-4" />Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
