import { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import {
  MoreHorizontal,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/common/empty-state'
import { UserAvatar } from '@/components/common/user-avatar'
import { ErrorState } from '@/components/feedback/error-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { WorkspaceRole } from '@/features/workspaces/workspaces.types'
import { toApiError } from '@/lib/api-error'
import {
  useProjectMembers,
  useUpdateProjectMember,
} from '../project-members.hooks'
import type { ProjectMember, ProjectMemberRole } from '../project-members.types'
import { ProjectMemberAddDialog } from './project-member-add-dialog'
import { ProjectMemberRemoveDialog } from './project-member-remove-dialog'

const roleLabel: Record<ProjectMemberRole, string> = {
  lead: 'Lead',
  admin: 'Admin',
  member: 'Member',
  viewer: 'Viewer',
}

const roleVariant: Record<
  ProjectMemberRole,
  'default' | 'secondary' | 'neutral'
> = {
  lead: 'default',
  admin: 'secondary',
  member: 'neutral',
  viewer: 'neutral',
}

interface Props {
  projectId: string
  workspaceId: string
  workspaceRole?: WorkspaceRole
  currentUserId?: string
}

export function ProjectMembersCard({
  projectId,
  workspaceId,
  workspaceRole,
  currentUserId,
}: Props) {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | ProjectMemberRole>('all')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(search), 250)
    return () => window.clearTimeout(t)
  }, [search])

  const params = useMemo(() => ({
    search: debouncedSearch || undefined,
    role: roleFilter === 'all' ? undefined : roleFilter,
    sortBy: 'joinedAt' as const,
    sortOrder,
    limit: 100,
    offset: 0,
  }), [debouncedSearch, roleFilter, sortOrder])

  const membersQuery = useProjectMembers(projectId, params)
  const updateMutation = useUpdateProjectMember(projectId)
  const [addOpen, setAddOpen] = useState(false)
  const [removingMember, setRemovingMember] = useState<ProjectMember | null>(
    null,
  )

  const isWorkspaceOwner = workspaceRole === 'owner'
  const isWorkspaceAdmin = workspaceRole === 'admin'
  const members = membersQuery.data ?? []
  const hasFilters = Boolean(search) || roleFilter !== 'all' || sortOrder !== 'desc'
  const myProjectRole = members.find((m) => m.userId === currentUserId)?.role
  const canManage =
    isWorkspaceOwner ||
    isWorkspaceAdmin ||
    myProjectRole === 'lead' ||
    myProjectRole === 'admin'

  const canChangeTo = (target: ProjectMember, next: ProjectMemberRole) => {
    if (target.role === next) return false
    if (next === 'lead' || next === 'admin') {
      return isWorkspaceOwner && target.role !== 'lead'
    }
    if (isWorkspaceOwner) return target.role !== 'lead'
    if (target.role === 'lead' || target.role === 'admin') return false
    const isProjectManager =
      myProjectRole === 'lead' || myProjectRole === 'admin'
    if (!isWorkspaceAdmin && !isProjectManager) return false
    if (
      myProjectRole === 'admin' &&
      target.role !== 'member' &&
      target.role !== 'viewer'
    ) {
      return false
    }
    if (isProjectManager && target.userId === currentUserId) return false
    return true
  }

  const canRemove = (target: ProjectMember) => {
    if (target.role === 'lead') return false
    if (isWorkspaceOwner) return true
    if (!canManage) return false
    if (target.role === 'admin') return false
    return true
  }

  const setRole = (member: ProjectMember, role: ProjectMemberRole) => {
    updateMutation.mutate(
      { memberId: member.id, payload: { role } },
      { onError: (e) => toast.error(toApiError(e).message) },
    )
  }

  return (
    <Card className="py-0">
      <CardHeader className="border-b py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              Project members ({members.length})
            </CardTitle>
            <CardDescription>
              People assigned access and roles inside this project.
            </CardDescription>
          </div>
          {canManage ? (
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <UserPlus />
              Add member
            </Button>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="border-border bg-surface-subtle/40 flex flex-col gap-2.5 border-b p-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden="true" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search members..." className="pl-9" />
          </div>
          <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as 'all' | ProjectMemberRole)}>
            <SelectTrigger className="h-9 w-[140px]"><SelectValue placeholder="Role" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="lead">Lead</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="member">Member</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortOrder} onValueChange={(v) => setSortOrder(v as 'asc' | 'desc')}>
            <SelectTrigger className="h-9 w-[150px]"><SelectValue placeholder="Order" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Newest joined</SelectItem>
              <SelectItem value="asc">Oldest joined</SelectItem>
            </SelectContent>
          </Select>
          {hasFilters ? <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setRoleFilter('all'); setSortOrder('desc') }}><RotateCcw />Reset</Button> : null}
        </div>
        {membersQuery.isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-56" />
                </div>
              </div>
            ))}
          </div>
        ) : membersQuery.isError ? (
          <div className="p-4">
            <ErrorState
              message={toApiError(membersQuery.error).message}
              onRetry={() => void membersQuery.refetch()}
            />
          </div>
        ) : members.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={hasFilters ? Search : UserRound}
              title={hasFilters ? 'No matching members' : 'No project members'}
              description={hasFilters ? 'Try a different search or role filter.' : 'Members added to this project will appear here.'}
              action={hasFilters ? <Button variant="outline" size="sm" onClick={() => { setSearch(''); setRoleFilter('all'); setSortOrder('desc') }}>Clear filters</Button> : undefined}
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4">Member</TableHead>
                <TableHead className="px-4">Role</TableHead>
                <TableHead className="hidden px-4 sm:table-cell">
                  Joined
                </TableHead>
                <TableHead className="w-12 px-4 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => {
                const isSelf = member.userId === currentUserId
                const actions: { label: string; role: ProjectMemberRole }[] = (
                  ['lead', 'admin', 'member', 'viewer'] as ProjectMemberRole[]
                )
                  .filter((r) => canChangeTo(member, r))
                  .map((r) => ({
                    label: `Make ${roleLabel[r].toLowerCase()}`,
                    role: r,
                  }))
                const removable = !isSelf && canRemove(member)
                const hasActions = actions.length > 0 || removable

                return (
                  <TableRow key={member.id}>
                    <TableCell className="px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar name={member.name} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {member.name}
                            {isSelf ? (
                              <span className="text-muted-foreground font-normal">
                                {' '}
                                (you)
                              </span>
                            ) : null}
                          </p>
                          <p className="text-muted-foreground truncate text-xs">
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge variant={roleVariant[member.role]}>
                        {roleLabel[member.role]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground hidden px-4 py-3 text-xs tabular-nums sm:table-cell">
                      {format(new Date(member.joinedAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      {hasActions ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Actions for ${member.name}`}
                            >
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {actions.map((a) => (
                              <DropdownMenuItem
                                key={a.role}
                                disabled={updateMutation.isPending}
                                onSelect={() => setRole(member, a.role)}
                              >
                                <ShieldCheck />
                                {a.label}
                              </DropdownMenuItem>
                            ))}
                            {removable ? (
                              <>
                                {actions.length > 0 ? (
                                  <DropdownMenuSeparator />
                                ) : null}
                                <DropdownMenuItem
                                  variant="destructive"
                                  onSelect={() => setRemovingMember(member)}
                                >
                                  <Trash2 />
                                  Remove member
                                </DropdownMenuItem>
                              </>
                            ) : null}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : null}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>

      <ProjectMemberAddDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        projectId={projectId}
        workspaceId={workspaceId}
        existingMembers={members}
        canAssignPrivilegedRoles={isWorkspaceOwner}
      />
      <ProjectMemberRemoveDialog
        open={removingMember !== null}
        onOpenChange={(o) => {
          if (!o) setRemovingMember(null)
        }}
        projectId={projectId}
        member={removingMember}
      />
    </Card>
  )
}
