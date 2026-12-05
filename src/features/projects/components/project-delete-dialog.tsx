import { ConfirmDeleteDialog } from '@/components/common/confirm-delete-dialog'
import { toApiError } from '@/lib/api-error'
import { toast } from 'sonner'
import { useDeleteProject } from '../projects.hooks'
import type { Project } from '../projects.types'

interface ProjectDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspaceId: string
  project: Project | null
  onDeleted?: () => void
}

export function ProjectDeleteDialog({
  open,
  onOpenChange,
  workspaceId,
  project,
  onDeleted,
}: ProjectDeleteDialogProps) {
  const deleteProject = useDeleteProject(workspaceId)

  const handleConfirm = async () => {
    if (!project) return
    try {
      await deleteProject.mutateAsync(project.id)
      onOpenChange(false)
      onDeleted?.()
    } catch (error) {
      toast.error(toApiError(error).message)
    }
  }

  return (
    <ConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete project"
      description={
        project
          ? `Delete "${project.name}" (${project.key})? This will remove its issues and related data. This cannot be undone.`
          : 'Delete this project?'
      }
      confirmLabel="Delete project"
      isPending={deleteProject.isPending}
      onConfirm={() => void handleConfirm()}
    />
  )
}
