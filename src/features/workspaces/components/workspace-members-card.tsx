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
import { toApiError } from '@/lib/api-error'
import {
  useUpdateWorkspaceMember,
  useWorkspaceMembers,
} from '../workspace-members.hooks'
import type {
  AssignableWorkspaceMemberRole,
  WorkspaceMember,
} from '../workspace-members.types'
import type { WorkspaceRole } from '../workspaces.types'
import { WorkspaceMemberAddDialog } from './workspace-member-add-dialog'
import { WorkspaceMemberRemoveDialog } from './workspace-member-remove-dialog'
import { WorkspaceRoleBadge } from './workspace-role-badge'

interface WorkspaceMembersCardProps {
  workspaceId: string
  currentUserRole?: WorkspaceRole
  currentUserId?: string
}

export function WorkspaceMembersCard({
  workspaceId,
  currentUserRole,
  currentUserId,
}: WorkspaceMembersCardProps) {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'owner' | 'admin' | 'member'>('all')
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

  const membersQuery = useWorkspaceMembers(workspaceId, params)
  const updateMutation = useUpdateWorkspaceMember(workspaceId)
  const [addOpen, setAddOpen] = useState(false)
  const [removingMember, setRemovingMember] =
    useState<WorkspaceMember | null>(null)

  const canAdd = currentUserRole === 'owner' || currentUserRole === 'admin'
  const canAssignAdmin = currentUserRole === 'owner'
  const canChangeRole = currentUserRole === 'owner'
  const canRemove = currentUserRole === 'owner' || currentUserRole === 'admin'
  const members = membersQuery.data ?? []
  const hasFilters = Boolean(search) || roleFilter !== 'all' || sortOrder !== 'desc'

  const handleRoleChange = (
    member: WorkspaceMember,
    role: AssignableWorkspaceMemberRole,
  ) => {
    updateMutation.mutate(
      {
        memberId: member.id,
        payload: { role },
      },
      {
        onError: (error) => toast.error(toApiError(error).message),
      },
    )
  }

  return (
    <Card className="py-0">
      <CardHeader className="border-b py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              Workspace members ({members.length})
            </CardTitle>
            <CardDescription>
              Manage who can access this workspace and their permissions.
            </CardDescription>
          </div>
          {canAdd ? (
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
          <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as 'all' | 'owner' | 'admin' | 'member')}>
            <SelectTrigger className="h-9 w-[140px]"><SelectValue placeholder="Role" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="owner">Owner</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="member">Member</SelectItem>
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
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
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
              title={hasFilters ? 'No matching members' : 'No members yet'}
              description={hasFilters ? 'Try a different search or role filter.' : 'Members will appear here once they are added to this workspace.'}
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
                const isOwner = member.role === 'owner'
                const canPromote = canChangeRole && member.role !== 'admin'
                const canDemote = canChangeRole && member.role !== 'member'
                const canRemoveMember =
                  canRemove &&
                  (currentUserRole === 'owner' || member.role === 'member')
                const hasActions =
                  !isSelf &&
                  !isOwner &&
                  (canPromote || canDemote || canRemoveMember)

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
                      <WorkspaceRoleBadge role={member.role} />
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
                            {canPromote ? (
                              <DropdownMenuItem
                                disabled={updateMutation.isPending}
                                onSelect={() =>
                                  handleRoleChange(member, 'admin')
                                }
                              >
                                <ShieldCheck />
                                Make admin
                              </DropdownMenuItem>
                            ) : null}
                            {canDemote ? (
                              <DropdownMenuItem
                                disabled={updateMutation.isPending}
                                onSelect={() =>
                                  handleRoleChange(member, 'member')
                                }
                              >
                                <UserRound />
                                Make member
                              </DropdownMenuItem>
                            ) : null}
                            {canRemoveMember ? (
                              <>
                                <DropdownMenuSeparator />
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

      <WorkspaceMemberAddDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        workspaceId={workspaceId}
        canAssignAdmin={canAssignAdmin}
      />

      <WorkspaceMemberRemoveDialog
        open={removingMember !== null}
        onOpenChange={(open) => {
          if (!open) {
            setRemovingMember(null)
          }
        }}
        workspaceId={workspaceId}
        member={removingMember}
      />
    </Card>
  )
}
