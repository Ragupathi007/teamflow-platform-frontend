import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { Building2, ChevronDown, FolderKanban, LayoutDashboard, Settings, UserRound } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/workspaces', label: 'Workspaces', icon: Building2 },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

export function AppSidebar({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const { data: workspaces } = useWorkspaces()
  const navigate = useNavigate()
  const params = useParams<{ workspaceId?: string }>()
  const selectedWorkspaceId = params.workspaceId ?? ''

  return (
    <aside className={cn('bg-card flex h-full w-64 flex-col border-r', mobile ? 'w-full border-r-0' : 'hidden md:flex')}>
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md text-xs font-semibold">TF</div>
        <div>
          <div className="text-sm font-semibold leading-none">TeamFlow</div>
          <div className="text-muted-foreground mt-1 text-[11px]">Project workspace</div>
        </div>
      </div>

      <div className="border-b p-3">
        <label className="text-muted-foreground mb-1.5 block px-1 text-[11px] font-medium uppercase tracking-wide">Workspace</label>
        <Select
          value={selectedWorkspaceId || undefined}
          onValueChange={(value) => {
            navigate(`/workspaces/${value}`)
            onNavigate?.()
          }}
        >
          <SelectTrigger className="h-9 bg-background">
            <SelectValue placeholder="Select workspace" />
          </SelectTrigger>
          <SelectContent>
            {(workspaces ?? []).map((ws) => (
              <SelectItem key={ws.id} value={ws.id}>
                <span className="flex items-center gap-2"><Building2 className="size-3.5 text-muted-foreground" />{ws.name}</span>
              </SelectItem>
            ))}
            {(workspaces ?? []).length === 0 ? (
              <div className="text-muted-foreground px-2 py-1.5 text-sm">No workspaces</div>
            ) : null}
          </SelectContent>
        </Select>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        <div className="text-muted-foreground mb-2 px-2 text-[11px] font-medium uppercase tracking-wide">Navigation</div>
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'text-muted-foreground hover:bg-accent hover:text-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                isActive && 'bg-accent text-foreground',
              )
            }
          >
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}

        <div className="text-muted-foreground mt-5 mb-2 px-2 text-[11px] font-medium uppercase tracking-wide">Planning</div>
        <div className="text-muted-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm">
          <FolderKanban className="size-4" />
          <span>Projects</span>
          <span className="ml-auto text-[10px]">via workspace</span>
        </div>
        <div className="text-muted-foreground flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm opacity-70">
          <Settings className="size-4" />
          <span>Settings</span>
          <span className="ml-auto text-[10px]">soon</span>
        </div>
      </nav>

      <div className="border-t p-3 text-[11px] text-muted-foreground">
        <div className="flex items-center justify-between">
          <span>TeamFlow v0.1</span>
          <ChevronDown className="size-3 opacity-0" />
        </div>
      </div>
    </aside>
  )
}
