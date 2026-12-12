import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  Bell,
  Building2,
  FolderKanban,
  KanbanSquare,
  LayoutDashboard,
  ListTodo,
  Settings,
  Users,
} from 'lucide-react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { useWorkspaceProjects } from '@/features/projects/projects.hooks'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  activeWorkspaceId?: string
}

export function CommandPalette({
  open,
  onOpenChange,
  activeWorkspaceId,
}: CommandPaletteProps) {
  const navigate = useNavigate()
  const workspacesQuery = useWorkspaces()
  const workspaces = workspacesQuery.data ?? []
  const targetWorkspaceId = activeWorkspaceId || workspaces[0]?.id
  const projectsQuery = useWorkspaceProjects(targetWorkspaceId)
  const projects = projectsQuery.data ?? []

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onOpenChange])

  const go = (to: string) => {
    onOpenChange(false)
    navigate(to)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Quick navigation"
      description="Jump to pages, workspaces, and projects."
    >
      <CommandInput placeholder="Search pages, workspaces, or projects..." />
      <CommandList>
        <CommandEmpty>No matching results.</CommandEmpty>

        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => go('/dashboard')}>
            <LayoutDashboard />
            <span>Dashboard</span>
            <CommandShortcut>Home</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => go('/workspaces')}>
            <Building2 />
            <span>Workspaces</span>
          </CommandItem>
          <CommandItem onSelect={() => go('/projects')}>
            <FolderKanban />
            <span>Projects</span>
          </CommandItem>
          <CommandItem onSelect={() => go('/issues')}>
            <ListTodo />
            <span>Issues</span>
          </CommandItem>
          <CommandItem onSelect={() => go('/notifications')}>
            <Bell />
            <span>Notifications</span>
          </CommandItem>
          <CommandItem onSelect={() => go('/activity')}>
            <Activity />
            <span>Activity</span>
          </CommandItem>
          <CommandItem onSelect={() => go('/members')}>
            <Users />
            <span>Team &amp; Members</span>
          </CommandItem>
          <CommandItem onSelect={() => go('/profile')}>
            <Settings />
            <span>Profile &amp; Settings</span>
          </CommandItem>
        </CommandGroup>

        {workspaces.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Workspaces">
              {workspaces.map((ws) => (
                <CommandItem
                  key={ws.id}
                  value={`workspace ${ws.name} ${ws.slug}`}
                  onSelect={() => go(`/workspaces/${ws.id}`)}
                >
                  <Building2 />
                  <span className="truncate">{ws.name}</span>
                  <span className="text-muted-foreground ml-auto text-xs capitalize">
                    {ws.role}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}

        {targetWorkspaceId && projects.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Projects">
              {projects.map((project) => (
                <CommandItem
                  key={`board-${project.id}`}
                  value={`project ${project.name} ${project.key} issues board`}
                  onSelect={() =>
                    go(
                      `/workspaces/${targetWorkspaceId}/projects/${project.id}/issues`,
                    )
                  }
                >
                  <KanbanSquare />
                  <span className="truncate">{project.name}</span>
                  <span className="text-muted-foreground ml-auto font-mono text-[11px]">
                    {project.key} · Board
                  </span>
                </CommandItem>
              ))}
              {projects.map((project) => (
                <CommandItem
                  key={`overview-${project.id}`}
                  value={`project ${project.name} ${project.key} overview`}
                  onSelect={() =>
                    go(`/workspaces/${targetWorkspaceId}/projects/${project.id}`)
                  }
                >
                  <FolderKanban />
                  <span className="truncate">{project.name}</span>
                  <span className="text-muted-foreground ml-auto font-mono text-[11px]">
                    {project.key} · Overview
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}
      </CommandList>
    </CommandDialog>
  )
}
