import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/common/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { applyServerErrors } from '@/lib/form-errors'
import { useCreateProject, useUpdateProject } from '../projects.hooks'
import { projectFormSchema, type ProjectFormValues } from '../projects.schemas'
import type { Project } from '../projects.types'

interface ProjectFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspaceId: string
  project?: Project
}

export function ProjectFormDialog({
  open,
  onOpenChange,
  workspaceId,
  project,
}: ProjectFormDialogProps) {
  const createProject = useCreateProject(workspaceId)
  const updateProject = useUpdateProject(workspaceId, project?.id ?? '')
  const isEdit = Boolean(project)
  const mutation = isEdit ? updateProject : createProject

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: { name: '', key: '', description: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: project?.name ?? '',
        key: project?.key ?? '',
        description: project?.description ?? '',
      })
    }
  }, [open, project, form])

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (project) {
        await updateProject.mutateAsync({
          name: values.name,
          key: values.key,
          description: values.description || null,
        })
      } else {
        await createProject.mutateAsync({
          name: values.name,
          key: values.key,
          description: values.description || undefined,
        })
      }
      onOpenChange(false)
    } catch (error) {
      const apiError = applyServerErrors(error, form.setError)
      if (apiError.fieldErrors.length === 0) {
        form.setError('root', { message: apiError.message })
      }
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit project' : 'Create project'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update project details.'
              : 'Projects organize issues inside a workspace.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
          <FormField
            id="project-name"
            label="Project name"
            error={form.formState.errors.name?.message}
            required
          >
            <Input
              id="project-name"
              {...form.register('name')}
              placeholder="Website Redesign"
              disabled={mutation.isPending}
            />
          </FormField>

          <FormField
            id="project-key"
            label="Project key"
            error={form.formState.errors.key?.message}
            required
          >
            <Input
              id="project-key"
              {...form.register('key')}
              placeholder="WEB"
              disabled={mutation.isPending}
              className="font-mono uppercase"
            />
          </FormField>

          <FormField
            id="project-description"
            label="Description"
            error={form.formState.errors.description?.message}
          >
            <Textarea
              id="project-description"
              {...form.register('description')}
              placeholder="What is this project about?"
              disabled={mutation.isPending}
            />
          </FormField>

          {form.formState.errors.root ? (
            <p className="text-destructive text-sm" role="alert">
              {form.formState.errors.root.message}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending
                ? 'Saving...'
                : isEdit
                  ? 'Save changes'
                  : 'Create project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
