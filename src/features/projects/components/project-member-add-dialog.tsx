import { useMemo, useState } from 'react'
import { Loader2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { FormField } from '@/components/common/form-field'
import { SearchableUserSelect } from '@/components/common/searchable-user-select'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toApiError } from '@/lib/api-error'
import { useWorkspaceMembers } from '@/features/workspaces/workspace-members.hooks'
import { useAddProjectMember } from '../project-members.hooks'
import type { ProjectMember, ProjectMemberRole } from '../project-members.types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  workspaceId: string
  existingMembers: ProjectMember[]
  canAssignPrivilegedRoles: boolean
}

const ROLE_OPTIONS: { value: ProjectMemberRole; label: string }[] = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'member', label: 'Member' },
  { value: 'admin', label: 'Admin' },
  { value: 'lead', label: 'Lead' },
]

function AddProjectMemberForm({
  projectId,
  workspaceId,
  existingMembers,
  canAssignPrivilegedRoles,
  onClose,
}: Omit<Props, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const addMutation = useAddProjectMember(projectId)
  const workspaceMembersQuery = useWorkspaceMembers(workspaceId)
  const [formError, setFormError] = useState<string | null>(null)
  const [selectedUserId, setSelectedUserId] = useState('')
  const [role, setRole] = useState<ProjectMemberRole>('member')

  const existingUserIds = useMemo(() => new Set(existingMembers.map((m) => m.userId)), [existingMembers])

  const options = useMemo(() => {
    return (workspaceMembersQuery.data ?? [])
      .filter((m) => !existingUserIds.has(m.userId))
      .map((m) => ({ id: m.userId, name: m.name, email: m.email, meta: m.role }))
  }, [workspaceMembersQuery.data, existingUserIds])

  const emptyMessage = (workspaceMembersQuery.data ?? []).length === 0
    ? 'No workspace members found.'
    : (workspaceMembersQuery.data ?? []).every((m) => existingUserIds.has(m.userId))
      ? 'All workspace members are already in this project.'
      : 'No workspace members found.'

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!selectedUserId) {
      setFormError('Select a workspace member to add.')
      return
    }

    try {
      await addMutation.mutateAsync({ userId: selectedUserId, role })
      onClose()
    } catch (error) {
      const apiError = toApiError(error)
      setFormError(apiError.message)
      toast.error(apiError.message)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormField
        id="project-member-user"
        label="Workspace member"
        hint="Only workspace members who are not already in this project are shown."
        required
      >
        <SearchableUserSelect
          id="project-member-user"
          options={options}
          value={selectedUserId}
          onChange={(id) => {
            setSelectedUserId(id)
            setFormError(null)
          }}
          loading={workspaceMembersQuery.isLoading}
          error={workspaceMembersQuery.isError ? toApiError(workspaceMembersQuery.error).message : null}
          onRetry={() => void workspaceMembersQuery.refetch()}
          disabled={addMutation.isPending}
          placeholder="Select a workspace member"
          searchPlaceholder="Search by name or email"
          emptyMessage={emptyMessage}
        />
      </FormField>

      <FormField
        id="project-member-role"
        label="Project role"
        hint={canAssignPrivilegedRoles ? 'Only the workspace owner can assign lead/admin.' : 'You can assign member or viewer.'}
      >
        <Select value={role} onValueChange={(value) => setRole(value as ProjectMemberRole)} disabled={addMutation.isPending}>
          <SelectTrigger id="project-member-role" className="w-full">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            {ROLE_OPTIONS.filter((o) => canAssignPrivilegedRoles || (o.value !== 'lead' && o.value !== 'admin')).map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      {formError ? <div role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">{formError}</div> : null}

      <DialogFooter>
        <Button type="button" variant="outline" disabled={addMutation.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={addMutation.isPending || workspaceMembersQuery.isLoading}>
          {addMutation.isPending ? <Loader2 className="animate-spin" /> : <UserPlus />}
          Add member
        </Button>
      </DialogFooter>
    </form>
  )
}

export function ProjectMemberAddDialog({ open, onOpenChange, projectId, workspaceId, existingMembers, canAssignPrivilegedRoles }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add project member</DialogTitle>
          <DialogDescription>Select an existing workspace member and assign a project role.</DialogDescription>
        </DialogHeader>
        {open ? (
          <AddProjectMemberForm
            projectId={projectId}
            workspaceId={workspaceId}
            existingMembers={existingMembers}
            canAssignPrivilegedRoles={canAssignPrivilegedRoles}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
