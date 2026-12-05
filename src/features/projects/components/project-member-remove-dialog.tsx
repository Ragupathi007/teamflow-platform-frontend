import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/common/confirm-delete-dialog'
import { toApiError } from '@/lib/api-error'
import { useRemoveProjectMember } from '../project-members.hooks'
import type { ProjectMember } from '../project-members.types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  member: ProjectMember | null
}

export function ProjectMemberRemoveDialog({ open, onOpenChange, projectId, member }: Props) {
  const removeMutation = useRemoveProjectMember(projectId)

  return (
    <ConfirmDeleteDialog
      open={open}
      onOpenChange={(nextOpen) => { if (!removeMutation.isPending) onOpenChange(nextOpen) }}
      title={`Remove ${member?.name ?? 'member'}?`}
      description="They will lose access to this project immediately."
      confirmLabel="Remove member"
      isPending={removeMutation.isPending}
      onConfirm={() => {
        if (!member) return
        removeMutation.mutate(member.id, {
          onSuccess: () => onOpenChange(false),
          onError: (error) => toast.error(toApiError(error).message),
        })
      }}
    />
  )
}
