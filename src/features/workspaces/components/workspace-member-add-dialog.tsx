import { useMemo, useState } from 'react'
import { Loader2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { FormField } from '@/components/common/form-field'
import { SearchableUserSelect } from '@/components/common/searchable-user-select'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toApiError } from '@/lib/api-error'
import { useUsers } from '@/features/users/users.hooks'
import { useAddWorkspaceMember, useWorkspaceMembers } from '../workspace-members.hooks'
import type { AssignableWorkspaceMemberRole, WorkspaceMember } from '../workspace-members.types'

interface WorkspaceMemberAddDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspaceId: string
  canAssignAdmin: boolean
  onAdded?: (member: WorkspaceMember) => void
}

function WorkspaceMemberAddForm({
  workspaceId,
  canAssignAdmin,
  onClose,
  onAdded,
}: Omit<WorkspaceMemberAddDialogProps, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const addMutation = useAddWorkspaceMember(workspaceId)
  const usersQuery = useUsers('', true)
  const membersQuery = useWorkspaceMembers(workspaceId)
  const [selectedUserId, setSelectedUserId] = useState('')
  const [role, setRole] = useState<AssignableWorkspaceMemberRole>('member')
  const [formError, setFormError] = useState<string | null>(null)

  const existingUserIds = useMemo(() => new Set((membersQuery.data ?? []).map((m) => m.userId)), [membersQuery.data])

  const options = useMemo(() => {
    return (usersQuery.data ?? [])
      .filter((u) => !existingUserIds.has(u.id))
      .map((u) => ({ id: u.id, name: u.name, email: u.email }))
  }, [usersQuery.data, existingUserIds])

  const emptyMessage = (usersQuery.data ?? []).length === 0
    ? 'No eligible users found.'
    : (usersQuery.data ?? []).every((u) => existingUserIds.has(u.id))
      ? 'All eligible users are already workspace members.'
      : 'No users found.'

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!selectedUserId) {
      setFormError('Select a user to add.')
      return
    }

    addMutation.mutate(
      { userId: selectedUserId, role },
      {
        onSuccess: (member) => {
          onClose()
          onAdded?.(member)
        },
        onError: (error) => {
          const apiError = toApiError(error)
          setFormError(apiError.message)
          toast.error(apiError.message)
        },
      },
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField
        id="workspace-member-user"
        label="User"
        hint="Select an existing TeamFlow user."
        required
      >
        <SearchableUserSelect
          id="workspace-member-user"
          options={options}
          value={selectedUserId}
          onChange={(id) => {
            setSelectedUserId(id)
            setFormError(null)
          }}
          loading={usersQuery.isLoading || membersQuery.isLoading}
          error={usersQuery.isError ? toApiError(usersQuery.error).message : membersQuery.isError ? toApiError(membersQuery.error).message : null}
          onRetry={() => {
            if (usersQuery.isError) void usersQuery.refetch()
            if (membersQuery.isError) void membersQuery.refetch()
          }}
          disabled={addMutation.isPending}
          emptyMessage={emptyMessage}
        />
      </FormField>

      <FormField
        id="member-role"
        label="Role"
        hint={canAssignAdmin ? 'Admins can manage workspace settings and members.' : 'Only the workspace owner can assign the admin role.'}
      >
        <Select value={role} onValueChange={(value) => setRole(value as AssignableWorkspaceMemberRole)} disabled={addMutation.isPending}>
          <SelectTrigger id="member-role" className="w-full">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="member">Member</SelectItem>
            {canAssignAdmin ? <SelectItem value="admin">Admin</SelectItem> : null}
          </SelectContent>
        </Select>
      </FormField>

      {formError ? (
        <div role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
          {formError}
        </div>
      ) : null}

      <DialogFooter>
        <Button type="button" variant="outline" disabled={addMutation.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={addMutation.isPending || usersQuery.isLoading || membersQuery.isLoading}>
          {addMutation.isPending ? <Loader2 className="animate-spin" /> : <UserPlus />}
          Add member
        </Button>
      </DialogFooter>
    </form>
  )
}

export function WorkspaceMemberAddDialog({
  open,
  onOpenChange,
  workspaceId,
  canAssignAdmin,
  onAdded,
}: WorkspaceMemberAddDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add workspace member</DialogTitle>
          <DialogDescription>
            Select an existing TeamFlow user and assign a workspace role.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <WorkspaceMemberAddForm
            workspaceId={workspaceId}
            canAssignAdmin={canAssignAdmin}
            onAdded={onAdded}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
