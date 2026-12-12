import { useState, type ReactNode } from 'react'
import { Link, useMatch, useNavigate, useParams } from 'react-router-dom'
import {
  Activity,
  Bell,
  Building2,
  Check,
  ChevronsUpDown,
  FolderKanban,
  KanbanSquare,
  LayoutDashboard,
  ListTodo,
  Plus,
  Settings,
  Users,
} from 'lucide-react'
import { UserAvatar } from '@/components/common/user-avatar'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { useUnreadNotificationCount } from '@/features/notifications/notifications.hooks'
import { useWorkspaceProjects } from '@/features/projects/projects.hooks'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { cn } from '@/lib/utils'

interface AppSidebarProps {
  collapsed?: boolean
  mobile?: boolean
  onNavigate?: () => void
}

interface SidebarNavItemProps {
  to: string
  end?: boolean
  isActive?: boolean
  isCompact: boolean
  label: string
  icon: ReactNode
  badgeCount?: number
  onClick?: () => void
}

function SidebarNavItem({
  to,
  end = false,
  isActive: isActiveOverride,
  isCompact,
  label,
  icon,
  badgeCount,
  onClick,
}: SidebarNavItemProps) {
  const matched = useMatch({ path: to, end })
  const isActive = isActiveOverride ?? Boolean(matched)

  const link = (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'group relative flex w-full items-center gap-3 rounded-sm px-3 py-2 text-[13px] font-medium transition-all duration-150',
        isCompact && 'justify-center px-2',
        isActive
          ? 'bg-primary/20 text-white shadow-[inset_0_0_0_1px_rgba(79,107,255,0.4)]'
          : 'text-[#98A0AB] hover:translate-x-0.5 hover:bg-white/[0.06] hover:text-white',
      )}
    >
      {isActive && !isCompact ? (
        <span
          aria-hidden="true"
          className="bg-primary absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full"
        />
      ) : null}
      <span
        className={cn(
          'relative flex shrink-0 items-center justify-center transition-colors',
          isActive ? 'text-[#8BA0FF]' : 'text-[#98A0AB] group-hover:text-white',
        )}
      >
        {icon}
        {isCompact && badgeCount && badgeCount > 0 ? (
          <span className="bg-error ring-sidebar absolute -top-1 -right-1 size-2 rounded-full ring-2" />
        ) : null}
      </span>
      {!isCompact ? <span className="min-w-0 flex-1 truncate">{label}</span> : null}
      {!isCompact && badgeCount && badgeCount > 0 ? (
        <span className="bg-primary text-primary-foreground ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold tabular-nums">
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      ) : null}
    </Link>
  )

  if (!isCompact) {
    return link
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">
        <span>{label}</span>
        {badgeCount && badgeCount > 0 ? (
          <span className="ml-1.5 text-[#8BA0FF]">({badgeCount})</span>
        ) : null}
      </TooltipContent>
    </Tooltip>
  )
}

export function AppSidebar({
  collapsed = false,
  mobile = false,
  onNavigate,
}: AppSidebarProps) {
  const navigate = useNavigate()
  const params = useParams<{ workspaceId?: string; projectId?: string }>()
  const [switcherOpen, setSwitcherOpen] = useState(false)

  const { data: currentUser } = useCurrentUser()
  const workspacesQuery = useWorkspaces()
  const workspaces = workspacesQuery.data ?? []
  const activeWorkspace =
    workspaces.find((ws) => ws.id === params.workspaceId) ?? workspaces[0]

  const projectsQuery = useWorkspaceProjects(activeWorkspace?.id)
  const projects = projectsQuery.data ?? []
  const unreadQuery = useUnreadNotificationCount()
  const unreadCount = unreadQuery.data ?? 0
  const isCompact = collapsed && !mobile

  const switcherButton = (
    <PopoverTrigger asChild>
      <Button
        variant="ghost"
        role="combobox"
        aria-expanded={switcherOpen}
        aria-label="Switch workspace"
        className={cn(
          'h-10 w-full border border-white/10 bg-white/[0.04] font-medium text-white hover:bg-white/[0.08] hover:text-white',
          isCompact ? 'justify-center px-0' : 'justify-between px-2.5',
        )}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="bg-primary/25 text-[#9BB0FF] flex size-6 shrink-0 items-center justify-center rounded-[6px] text-[10px] font-bold uppercase">
            {activeWorkspace?.name?.slice(0, 2) ?? (
              <Building2 className="size-3.5" />
            )}
          </span>
          {!isCompact ? (
            <span className="truncate text-[13px] text-white/95">
              {activeWorkspace?.name ?? 'Select workspace'}
            </span>
          ) : null}
        </span>
        {!isCompact ? (
          <ChevronsUpDown className="size-3.5 shrink-0 text-[#98A0AB]" />
        ) : null}
      </Button>
    </PopoverTrigger>
  )

  return (
    <aside
      className={cn(
        'bg-sidebar text-sidebar-foreground flex h-full shrink-0 flex-col border-r border-white/[0.08] transition-[width] duration-200 ease-out',
        mobile
          ? 'w-full'
          : isCompact
            ? 'hidden w-[68px] md:flex'
            : 'hidden w-[256px] md:flex',
      )}
    >
      {/* Brand header */}
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-white/[0.08] px-3',
          isCompact ? 'justify-center' : 'gap-3 px-4',
        )}
      >
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="focus-visible:ring-primary flex min-w-0 items-center gap-3 rounded-sm focus-visible:ring-2 focus-visible:outline-none"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-gradient-to-br from-[#4F6BFF] to-[#8B5CF6] text-xs font-bold tracking-tight text-white shadow-sm">
            TF
          </div>
          {!isCompact ? (
            <div className="min-w-0">
              <div className="truncate text-[15px] leading-none font-semibold tracking-tight text-white">
                TeamFlow
              </div>
              <div className="mt-1 truncate text-[11px] text-[#98A0AB]">
                Workspace SaaS
              </div>
            </div>
          ) : null}
        </Link>
      </div>

      {/* Workspace switcher */}
      <div
        className={cn(
          'shrink-0 border-b border-white/[0.08] p-3',
          isCompact && 'px-2.5',
        )}
      >
        {!isCompact ? (
          <p className="mb-1.5 px-1 text-[10px] font-semibold tracking-wider text-[#737B85] uppercase">
            Active workspace
          </p>
        ) : null}
        <Popover open={switcherOpen} onOpenChange={setSwitcherOpen}>
          {isCompact ? (
            <Tooltip>
              <TooltipTrigger asChild>{switcherButton}</TooltipTrigger>
              <TooltipContent side="right">
                {activeWorkspace?.name ?? 'Switch workspace'}
              </TooltipContent>
            </Tooltip>
          ) : (
            switcherButton
          )}
          <PopoverContent
            className="w-64 p-0"
            align="start"
            side={isCompact ? 'right' : 'bottom'}
          >
            <Command>
              <CommandInput placeholder="Find workspace..." />
              <CommandList>
                <CommandEmpty>No workspaces found.</CommandEmpty>
                <CommandGroup heading="Your workspaces">
                  {workspaces.map((ws) => (
                    <CommandItem
                      key={ws.id}
                      value={`${ws.name} ${ws.slug}`}
                      onSelect={() => {
                        setSwitcherOpen(false)
                        navigate(`/workspaces/${ws.id}`)
                        onNavigate?.()
                      }}
                    >
                      <Building2 className="text-muted-foreground size-4 shrink-0" />
                      <span className="truncate font-medium">{ws.name}</span>
                      <span className="text-muted-foreground ml-auto text-[11px] capitalize">
                        {ws.role}
                      </span>
                      <Check
                        className={cn(
                          'text-primary size-3.5 shrink-0',
                          activeWorkspace?.id === ws.id
                            ? 'opacity-100'
                            : 'opacity-0',
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    onSelect={() => {
                      setSwitcherOpen(false)
                      navigate('/workspaces')
                      onNavigate?.()
                    }}
                  >
                    <Plus className="size-4" />
                    <span>Manage all workspaces</span>
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Scrollable Navigation */}
      <ScrollArea className="min-h-0 flex-1 overflow-hidden">
        <nav
          aria-label="Primary"
          className={cn('space-y-5 p-3', isCompact && 'px-2.5')}
        >
          <div className="space-y-1">
            {!isCompact ? (
              <p className="mb-1.5 px-2 text-[10px] font-semibold tracking-wider text-[#737B85] uppercase">
                Platform
              </p>
            ) : null}
            <SidebarNavItem
              to="/dashboard"
              isCompact={isCompact}
              label="Dashboard"
              icon={<LayoutDashboard className="size-4 shrink-0" />}
              onClick={onNavigate}
            />
            <SidebarNavItem
              to="/workspaces"
              isCompact={isCompact}
              label="Workspaces"
              icon={<Building2 className="size-4 shrink-0" />}
              onClick={onNavigate}
            />
            <SidebarNavItem
              to="/projects"
              isCompact={isCompact}
              label="Projects"
              icon={<FolderKanban className="size-4 shrink-0" />}
              onClick={onNavigate}
            />
            <SidebarNavItem
              to="/issues"
              isCompact={isCompact}
              label="Issues"
              icon={<ListTodo className="size-4 shrink-0" />}
              onClick={onNavigate}
            />
            <SidebarNavItem
              to="/notifications"
              isCompact={isCompact}
              label="Notifications"
              icon={<Bell className="size-4 shrink-0" />}
              badgeCount={unreadCount}
              onClick={onNavigate}
            />
            <SidebarNavItem
              to="/activity"
              isCompact={isCompact}
              label="Activity"
              icon={<Activity className="size-4 shrink-0" />}
              onClick={onNavigate}
            />
            <SidebarNavItem
              to="/members"
              isCompact={isCompact}
              label="Team / Members"
              icon={<Users className="size-4 shrink-0" />}
              onClick={onNavigate}
            />
            <SidebarNavItem
              to="/profile"
              isCompact={isCompact}
              label="Settings"
              icon={<Settings className="size-4 shrink-0" />}
              onClick={onNavigate}
            />
          </div>

          {/* Active Project Context */}
          {params.workspaceId && params.projectId ? (
            <div>
              {!isCompact ? (
                <p className="mb-1.5 px-2 text-[10px] font-semibold tracking-wider text-[#737B85] uppercase">
                  Current project
                </p>
              ) : (
                <div className="my-2 h-px bg-white/10" />
              )}
              <div className="space-y-1">
                <SidebarNavItem
                  to={`/workspaces/${params.workspaceId}/projects/${params.projectId}/issues`}
                  isCompact={isCompact}
                  label="Issues Board"
                  icon={<KanbanSquare className="size-4 shrink-0" />}
                  onClick={onNavigate}
                />
                <SidebarNavItem
                  to={`/workspaces/${params.workspaceId}/projects/${params.projectId}`}
                  end
                  isCompact={isCompact}
                  label="Project Overview"
                  icon={<FolderKanban className="size-4 shrink-0" />}
                  onClick={onNavigate}
                />
              </div>
            </div>
          ) : null}

          {/* Active Workspace Projects */}
          {activeWorkspace && !isCompact ? (
            <div>
              <div className="mb-1.5 flex items-center justify-between px-2">
                <span className="text-[10px] font-semibold tracking-wider text-[#737B85] uppercase">
                  Recent projects
                </span>
                <Link
                  to={`/workspaces/${activeWorkspace.id}`}
                  onClick={onNavigate}
                  className="text-[11px] font-medium text-[#98A0AB] transition-colors hover:text-white"
                >
                  View all
                </Link>
              </div>

              {projects.length === 0 ? (
                <p className="px-2 py-1.5 text-xs text-[#737B85]">
                  No projects in {activeWorkspace.name} yet.
                </p>
              ) : (
                <div className="space-y-1">
                  {projects.slice(0, 6).map((project) => (
                    <SidebarNavItem
                      key={project.id}
                      to={`/workspaces/${activeWorkspace.id}/projects/${project.id}/issues`}
                      isActive={params.projectId === project.id}
                      isCompact={false}
                      label={project.name}
                      icon={
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-white/10 font-mono text-[9px] font-semibold text-white/90">
                          {project.key.slice(0, 3)}
                        </span>
                      }
                      onClick={onNavigate}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </nav>
      </ScrollArea>

      {/* Bottom User Profile Section */}
      <div
        className={cn(
          'shrink-0 border-t border-white/[0.08] p-3',
          isCompact && 'px-2.5',
        )}
      >
        {isCompact ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to="/profile"
                onClick={onNavigate}
                className="flex items-center justify-center rounded-sm p-1.5 transition-colors hover:bg-white/[0.06]"
                aria-label="User profile and settings"
              >
                <UserAvatar
                  name={currentUser?.name ?? 'User'}
                  size="sm"
                  className="ring-1 ring-white/20"
                />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">
              <div>
                <p className="font-medium">{currentUser?.name ?? 'Account'}</p>
                <p className="text-[11px] text-[#98A0AB]">{currentUser?.email}</p>
              </div>
            </TooltipContent>
          </Tooltip>
        ) : (
          <Link
            to="/profile"
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-sm px-2 py-2 transition-colors hover:bg-white/[0.06]"
          >
            <UserAvatar
              name={currentUser?.name ?? 'User'}
              size="sm"
              className="ring-1 ring-white/15"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-white">
                {currentUser?.name ?? 'Account'}
              </p>
              <p className="truncate text-[11px] text-[#98A0AB]">
                {currentUser?.email ?? 'Manage profile'}
              </p>
            </div>
            <Settings className="size-3.5 shrink-0 text-[#98A0AB]" />
          </Link>
        )}
      </div>
    </aside>
  )
}
