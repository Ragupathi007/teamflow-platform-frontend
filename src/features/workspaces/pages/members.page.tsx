import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Plus, Users } from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { toApiError } from '@/lib/api-error'
import { WorkspaceMembersCard } from '../components/workspace-members-card'
import { WorkspaceRoleBadge } from '../components/workspace-role-badge'
import { useWorkspaces } from '../workspaces.hooks'

export function MembersPage() {
  const { data: currentUser } = useCurrentUser()
  const workspacesQuery = useWorkspaces()
  const workspaces = workspacesQuery.data ?? []
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>('')

  const activeWorkspace =
    workspaces.find((w) => w.id === selectedWorkspaceId) ?? workspaces[0]

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Directory"
        title="Team & Members"
        description="Manage workspace access, team roles, and member permissions."
        actions={
          workspaces.length > 0 && activeWorkspace ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <Select
                value={activeWorkspace.id}
                onValueChange={setSelectedWorkspaceId}
              >
                <SelectTrigger className="w-[220px]" aria-label="Select workspace">
                  <SelectValue placeholder="Select workspace" />
                </SelectTrigger>
                <SelectContent>
                  {workspaces.map((ws) => (
                    <SelectItem key={ws.id} value={ws.id}>
                      {ws.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <WorkspaceRoleBadge role={activeWorkspace.role} />
              <Button asChild variant="outline" size="sm">
                <Link to={`/workspaces/${activeWorkspace.id}`}>
                  <Building2 />
                  Open workspace
                </Link>
              </Button>
            </div>
          ) : null
        }
      />

      {workspacesQuery.isLoading ? (
        <LoadingState label="Loading workspaces..." />
      ) : workspacesQuery.isError ? (
        <ErrorState
          message={toApiError(workspacesQuery.error).message}
          onRetry={() => void workspacesQuery.refetch()}
        />
      ) : !activeWorkspace ? (
        <EmptyState
          icon={Users}
          title="No workspaces available"
          description="Create or join a workspace to view and manage team members."
          action={
            <Button asChild size="sm">
              <Link to="/workspaces">
                <Plus />
                Go to Workspaces
              </Link>
            </Button>
          }
        />
      ) : (
        <WorkspaceMembersCard
          workspaceId={activeWorkspace.id}
          currentUserRole={activeWorkspace.role}
          currentUserId={currentUser?.id}
        />
      )}
    </PageContainer>
  )
}
