import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { Bell, Building2, FolderKanban, LayoutDashboard, Settings, UserRound, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const topNav = [
  { to: '/dashboard', label: 'For you', icon: LayoutDashboard },
  { to: '/workspaces', label: 'Workspaces', icon: Building2 },
  { to: '/notifications', label: 'Notifications', icon: Bell, disabled: true },
]

export function AppSidebar({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const { data: workspaces } = useWorkspaces()
  const navigate = useNavigate()
  const params = useParams<{ workspaceId?: string; projectId?: string }>()
  const selectedWorkspaceId = params.workspaceId ?? ''

  return (
    <aside className={cn('bg-sidebar text-sidebar-foreground flex h-full w-[260px] shrink-0 flex-col border-r', mobile ? 'w-full border-r-0' : 'hidden md:flex')}>
      <div className="flex h-14 items-center gap-3 border-b px-4">
        <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded text-[11px] font-bold tracking-tight">TF</div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold leading-none">TeamFlow</div>
          <div className="text-muted-foreground mt-1 text-[11px]">Software project</div>
        </div>
      </div>

      <div className="border-b px-3 py-3">
        <label className="text-muted-foreground mb-1.5 block px-1 text-[11px] font-semibold uppercase tracking-[0.08em]">Workspace</label>
        <Select value={selectedWorkspaceId || undefined} onValueChange={(value) => { navigate(`/workspaces/${value}`); onNavigate?.() }}>
          <SelectTrigger className="h-9 bg-background">
            <SelectValue placeholder="Select workspace" />
          </SelectTrigger>
          <SelectContent>
            {(workspaces ?? []).map((ws) => (
              <SelectItem key={ws.id} value={ws.id}>{ws.name}</SelectItem>
            ))}
            {(workspaces ?? []).length === 0 ? <div className="text-muted-foreground px-2 py-1.5 text-sm">No workspaces</div> : null}
          </SelectContent>
        </Select>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3">
        <div className="space-y-0.5">
          {topNav.map(({ to, label, icon: Icon, disabled }) => disabled ? (
            <div key={to} className="text-muted-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm opacity-60">
              <Icon className="size-4" />
              <span>{label}</span>
              <span className="ml-auto text-[10px]">Soon</span>
            </div>
          ) : (
            <NavLink key={to} to={to} onClick={onNavigate} className={({ isActive }) => cn('text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors', isActive && 'bg-accent text-accent-foreground')}>
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
        </div>

        <div className="mt-6">
          <div className="text-muted-foreground mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.08em]">Project</div>
          {params.workspaceId && params.projectId ? (
            <div className="space-y-0.5">
              <NavLink to={`/workspaces/${params.workspaceId}/projects/${params.projectId}`} end onClick={onNavigate} className={({ isActive }) => cn('text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium', isActive && 'bg-accent text-accent-foreground')}>
                <FolderKanban className="size-4" />Overview
              </NavLink>
              <NavLink to={`/workspaces/${params.workspaceId}/projects/${params.projectId}/issues`} onClick={onNavigate} className={({ isActive }) => cn('text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium', isActive && 'bg-accent text-accent-foreground')}>
                <LayoutDashboard className="size-4" />Issues
              </NavLink>
              <div className="text-muted-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm opacity-60"><Users className="size-4" />Board <span className="ml-auto text-[10px]">Soon</span></div>
            </div>
          ) : (
            <div className="text-muted-foreground rounded-md border border-dashed px-3 py-3 text-xs leading-5">Select a workspace and open a project to see project navigation.</div>
          )}
        </div>

        <div className="mt-6">
          <div className="text-muted-foreground mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.08em]">Account</div>
          <NavLink to="/profile" onClick={onNavigate} className={({ isActive }) => cn('text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium', isActive && 'bg-accent text-accent-foreground')}>
            <UserRound className="size-4" />Profile
          </NavLink>
          <div className="text-muted-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm opacity-60"><Settings className="size-4" />Settings <span className="ml-auto text-[10px]">Soon</span></div>
        </div>
      </nav>
    </aside>
  )
}
