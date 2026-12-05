import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  FolderKanban,
  KanbanSquare,
  LayoutDashboard,
  Monitor,
  Moon,
  Sun,
  UserRound,
} from 'lucide-react'
import { useAppDispatch } from '@/app/hooks'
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
import { setTheme } from '@/store/ui-slice'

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
  const dispatch = useAppDispatch()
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
      description="Jump to pages, workspaces, projects, or change appearance."
    >
      <CommandInput placeholder="Search workspaces, projects, or commands..." />
      <CommandList>
        <CommandEmpty>No matching results.</CommandEmpty>

        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => go('/dashboard')}>
            <LayoutDashboard />
            <span>For you</span>
            <CommandShortcut>Home</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => go('/workspaces')}>
            <Building2 />
            <span>All workspaces</span>
          </CommandItem>
          <CommandItem onSelect={() => go('/profile')}>
            <UserRound />
            <span>Profile &amp; appearance</span>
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

        <CommandSeparator />
        <CommandGroup heading="Theme">
          <CommandItem
            onSelect={() => {
              dispatch(setTheme('light'))
              onOpenChange(false)
            }}
          >
            <Sun />
            <span>Switch to light theme</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              dispatch(setTheme('dark'))
              onOpenChange(false)
            }}
          >
            <Moon />
            <span>Switch to dark theme</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              dispatch(setTheme('system'))
              onOpenChange(false)
            }}
          >
            <Monitor />
            <span>Use system theme</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
