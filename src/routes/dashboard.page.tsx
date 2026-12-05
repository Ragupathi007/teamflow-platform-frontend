import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { ArrowRight, Building2, FolderKanban, Plus, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { useWorkspaces } from '@/features/workspaces/workspaces.hooks'
import { useWorkspaceProjects } from '@/features/projects/projects.hooks'

function RecentProjects({ workspaceId, workspaceName }: { workspaceId: string; workspaceName: string }) {
  const projectsQuery = useWorkspaceProjects(workspaceId)
  const projects = (projectsQuery.data ?? []).slice(0, 4)

  if (projectsQuery.isLoading) {
    return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
  }
  if (projects.length === 0) {
    return <div className="rounded-md border border-dashed px-4 py-6 text-sm text-muted-foreground">No projects in {workspaceName} yet.</div>
  }
  return (
    <div className="divide-y rounded-md border">
      {projects.map((p) => (
        <Link key={p.id} to={`/workspaces/${workspaceId}/projects/${p.id}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-muted/40">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-mono text-[11px]">{p.key}</span>
              <span className="truncate text-sm font-medium">{p.name}</span>
            </div>
            <div className="text-muted-foreground mt-0.5 text-xs">Updated {formatDistanceToNow(new Date(p.updatedAt), { addSuffix: true })}</div>
          </div>
          <ArrowRight className="text-muted-foreground size-4 shrink-0" />
        </Link>
      ))}
    </div>
  )
}

export function DashboardPage() {
  const { data: user } = useCurrentUser()
  const workspacesQuery = useWorkspaces()
  const workspaces = workspacesQuery.data ?? []
  const firstName = user?.name.split(' ')[0] ?? 'there'
  const primaryWorkspace = workspaces[0]

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-muted-foreground text-sm">TeamFlow</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">For you</h1>
          <p className="text-muted-foreground mt-1 text-sm">Welcome back, {firstName}. Here’s what’s happening across your workspaces.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm"><Link to="/workspaces"><Building2 className="size-4" />Workspaces</Link></Button>
          <Button asChild size="sm"><Link to={primaryWorkspace ? `/workspaces/${primaryWorkspace.id}` : '/workspaces'}><Plus className="size-4" />Open workspace</Link></Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="gap-3 py-4">
          <CardHeader className="px-4"><CardDescription>Workspaces</CardDescription><CardTitle className="text-2xl">{workspacesQuery.isLoading ? '—' : workspaces.length}</CardTitle></CardHeader>
        </Card>
        <Card className="gap-3 py-4">
          <CardHeader className="px-4"><CardDescription>Your role</CardDescription><CardTitle className="text-base">{primaryWorkspace?.role ? primaryWorkspace.role.charAt(0).toUpperCase() + primaryWorkspace.role.slice(1) : 'Member'}</CardTitle></CardHeader>
        </Card>
        <Card className="gap-3 py-4">
          <CardHeader className="px-4"><CardDescription>Account</CardDescription><CardTitle className="truncate text-base">{user?.email ?? '—'}</CardTitle></CardHeader>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Recent projects</CardTitle>
                <CardDescription>{primaryWorkspace ? `From ${primaryWorkspace.name}` : 'Create or open a workspace to see projects.'}</CardDescription>
              </div>
              {primaryWorkspace ? <Button asChild variant="ghost" size="sm"><Link to={`/workspaces/${primaryWorkspace.id}`}>View workspace</Link></Button> : null}
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            {workspacesQuery.isLoading ? <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              : primaryWorkspace ? <RecentProjects workspaceId={primaryWorkspace.id} workspaceName={primaryWorkspace.name} />
              : <div className="rounded-md border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">No workspace yet. Create one to start tracking projects and issues.</div>}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b"><CardTitle className="text-base">Quick actions</CardTitle><CardDescription>Common things you can do right now.</CardDescription></CardHeader>
            <CardContent className="space-y-2 pt-4">
              <Link to="/workspaces" className="hover:bg-muted flex items-center gap-3 rounded-md border px-3 py-3 text-sm"><Building2 className="text-muted-foreground size-4" /><span className="font-medium">Browse workspaces</span></Link>
              <Link to="/profile" className="hover:bg-muted flex items-center gap-3 rounded-md border px-3 py-3 text-sm"><UserRound className="text-muted-foreground size-4" /><span className="font-medium">Manage profile</span></Link>
              <div className="flex items-center gap-3 rounded-md border px-3 py-3 text-sm text-muted-foreground"><FolderKanban className="size-4" /><span>Issues appear inside each project</span></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b"><CardTitle className="text-base">Assigned to me</CardTitle><CardDescription>Issues assigned across projects.</CardDescription></CardHeader>
            <CardContent className="pt-5">
              <div className="rounded-md border border-dashed px-4 py-6 text-sm text-muted-foreground">Open a project’s Issues page to view and filter issues. Cross-project “assigned to me” requires a dedicated API and is planned next.</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
