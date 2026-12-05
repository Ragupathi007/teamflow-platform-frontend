import { useState, type ReactNode } from 'react'
import { Link, useMatch, useNavigate, useParams } from 'react-router-dom'
import {
  Building2,
  Check,
  ChevronsUpDown,
  FolderKanban,
  KanbanSquare,
  LayoutDashboard,
  Plus,
  UserRound,
} from 'lucide-react'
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
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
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
  onClick?: () => void
}

function SidebarNavItem({
  to,
  end = false,
  isActive: isActiveOverride,
  isCompact,
  label,
  icon,
  onClick,
}: SidebarNavItemProps) {
  const matched = useMatch({ path: to, end })
  const isActive = isActiveOverride ?? Boolean(matched)

  const link = (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
        isCompact && 'justify-center px-2',
        isActive
          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
          : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
      )}
    >
      {icon}
      {!isCompact ? <span className="truncate">{label}</span> : null}
    </Link>
  )

  if (!isCompact) {
    return link
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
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

  const workspacesQuery = useWorkspaces()
  const workspaces = workspacesQuery.data ?? []
  const activeWorkspace =
    workspaces.find((ws) => ws.id === params.workspaceId) ?? workspaces[0]

  const projectsQuery = useWorkspaceProjects(activeWorkspace?.id)
  const projects = projectsQuery.data ?? []
  const isCompact = collapsed && !mobile

  const switcherButton = (
    <PopoverTrigger asChild>
      <Button
        variant="outline"
        role="combobox"
        aria-expanded={switcherOpen}
        aria-label="Switch workspace"
        className={cn(
          'bg-background h-9 w-full font-medium',
          isCompact ? 'justify-center px-0' : 'justify-between px-2.5',
        )}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <span className="bg-primary/10 text-primary flex size-5 shrink-0 items-center justify-center rounded text-[10px] font-semibold uppercase">
            {activeWorkspace?.name?.slice(0, 2) ?? (
              <Building2 className="size-3.5" />
            )}
          </span>
          {!isCompact ? (
            <span className="truncate text-sm">
              {activeWorkspace?.name ?? 'Select workspace'}
            </span>
          ) : null}
        </span>
        {!isCompact ? (
          <ChevronsUpDown className="text-muted-foreground size-3.5 shrink-0" />
        ) : null}
      </Button>
    </PopoverTrigger>
  )

  return (
    <aside
      className={cn(
        'bg-sidebar text-sidebar-foreground flex h-full shrink-0 flex-col transition-[width] duration-200',
        mobile
          ? 'w-full'
          : isCompact
            ? 'hidden w-[60px] border-r md:flex'
            : 'hidden w-[248px] border-r md:flex',
      )}
    >
      {/* Brand header */}
      <div
        className={cn(
          'flex h-13 shrink-0 items-center border-b px-3',
          isCompact ? 'justify-center' : 'gap-2.5 px-4',
        )}
      >
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <div className="bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-md text-[11px] font-bold tracking-tight">
            TF
          </div>
          {!isCompact ? (
            <div className="min-w-0">
              <div className="truncate text-sm leading-none font-semibold tracking-tight">
                TeamFlow
              </div>
              <div className="text-muted-foreground mt-0.5 truncate text-[11px]">
                Workspace suite
              </div>
            </div>
          ) : null}
        </Link>
      </div>

      {/* Workspace switcher */}
      <div className={cn('shrink-0 border-b p-2.5', isCompact && 'px-2')}>
        {!isCompact ? (
          <p className="text-muted-foreground mb-1.5 px-1 text-[10px] font-semibold tracking-wider uppercase">
            Workspace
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
                          'size-3.5 shrink-0',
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
          className={cn('space-y-5 p-2.5', isCompact && 'px-2')}
        >
          <div className="space-y-0.5">
            <SidebarNavItem
              to="/dashboard"
              isCompact={isCompact}
              label="For you"
              icon={<LayoutDashboard className="size-4 shrink-0" />}
              onClick={onNavigate}
            />
            <SidebarNavItem
              to="/workspaces"
              end
              isCompact={isCompact}
              label="Workspaces"
              icon={<Building2 className="size-4 shrink-0" />}
              onClick={onNavigate}
            />
          </div>

          {/* Active Project Context */}
          {params.workspaceId && params.projectId ? (
            <div>
              {!isCompact ? (
                <p className="text-muted-foreground mb-1.5 px-2 text-[10px] font-semibold tracking-wider uppercase">
                  Current project
                </p>
              ) : (
                <Separator className="my-2" />
              )}
              <div className="space-y-0.5">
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
          {activeWorkspace ? (
            <div>
              {!isCompact ? (
                <div className="mb-1.5 flex items-center justify-between px-2">
                  <span className="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
                    Projects
                  </span>
                  <Link
                    to={`/workspaces/${activeWorkspace.id}`}
                    onClick={onNavigate}
                    className="text-muted-foreground hover:text-foreground text-[11px] font-medium"
                  >
                    View all
                  </Link>
                </div>
              ) : (
                <Separator className="my-2" />
              )}

              {projects.length === 0 ? (
                !isCompact ? (
                  <p className="text-muted-foreground px-2 py-1.5 text-xs">
                    No projects in {activeWorkspace.name} yet.
                  </p>
                ) : null
              ) : (
                <div className="space-y-0.5">
                  {projects.slice(0, 8).map((project) => (
                    <SidebarNavItem
                      key={project.id}
                      to={`/workspaces/${activeWorkspace.id}/projects/${project.id}/issues`}
                      isActive={params.projectId === project.id}
                      isCompact={isCompact}
                      label={project.name}
                      icon={
                        <span className="bg-muted text-muted-foreground flex size-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-semibold">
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

      {/* Bottom Account Link */}
      <div className={cn('shrink-0 border-t p-2.5', isCompact && 'px-2')}>
        <SidebarNavItem
          to="/profile"
          isCompact={isCompact}
          label="Profile & Settings"
          icon={<UserRound className="size-4 shrink-0" />}
          onClick={onNavigate}
        />
      </div>
    </aside>
  )
}
