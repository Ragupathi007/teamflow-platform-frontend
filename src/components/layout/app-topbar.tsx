import { Link, useLocation } from 'react-router-dom'
import { Bell, LogOut, Menu, Search, UserRound } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCurrentUser, useLogout } from '@/features/auth/auth.hooks'
import { getInitials } from '@/lib/initials'

function useBreadcrumb() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/workspaces')) return 'Workspaces'
  if (pathname.startsWith('/profile')) return 'Profile'
  if (pathname.startsWith('/dashboard')) return 'Dashboard'
  if (pathname.startsWith('/w/')) return 'Project'
  return 'TeamFlow'
}

export function AppTopbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()
  const section = useBreadcrumb()

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick} aria-label="Open menu">
          <Menu className="size-4" />
        </Button>
        <div className="text-muted-foreground hidden items-center gap-2 text-sm sm:flex">
          <span className="font-medium text-foreground">TeamFlow</span>
          <span>/</span>
          <span>{section}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="text-muted-foreground hidden h-9 w-64 items-center gap-2 rounded-md border bg-muted/30 px-3 text-sm md:flex">
          <Search className="size-4" />
          <span>Search (coming soon)</span>
        </div>
        <Button variant="ghost" size="icon" aria-label="Notifications" disabled title="Notifications coming soon">
          <Bell className="size-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-9 gap-2 px-2">
              <Avatar className="size-7">
                <AvatarFallback className="text-[11px]">{user ? getInitials(user.name) : '?'}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-32 truncate text-sm sm:inline">{user?.name ?? 'Account'}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="truncate font-medium">{user?.name}</div>
              <div className="text-muted-foreground truncate text-xs font-normal">{user?.email}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile"><UserRound className="mr-2 size-4" />Profile</Link>
            </DropdownMenuItem>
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
