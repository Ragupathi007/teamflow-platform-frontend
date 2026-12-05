import { useEffect, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Plus } from 'lucide-react'
import { FormAlert } from '@/components/common/form-alert'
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
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { applyServerErrors } from '@/lib/form-errors'
import { useCreateIssue } from '../../issues.hooks'
import {
  createIssueSchema,
  type CreateIssueFormValues,
} from '../../issues.schemas'
import type { IssueStatus } from '../../issues.types'
import { formatIssueLabel } from '../../issues.utils'
import type { ProjectMember } from '../../project-members.types'
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  ISSUE_TYPES,
} from '../../issues.constants'

interface IssueCreateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  members: ProjectMember[]
  defaultStatus?: IssueStatus
}

export function IssueCreateDialog({
  open,
  onOpenChange,
  projectId,
  members,
  defaultStatus = 'todo',
}: IssueCreateDialogProps) {
  const mutation = useCreateIssue(projectId)

  const form = useForm<CreateIssueFormValues>({
    resolver: zodResolver(createIssueSchema),
    defaultValues: {
      title: '',
      description: '',
      type: 'task',
      status: defaultStatus,
      priority: 'medium',
      assigneeId: '',
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        title: '',
        description: '',
        type: 'task',
        status: defaultStatus,
        priority: 'medium',
        assigneeId: '',
      })
    }
  }, [open, defaultStatus, form])

  const values = useWatch({ control: form.control })

  const memberOptions = useMemo(
    () =>
      members.map((m) => ({
        id: m.userId,
        name: m.name,
        email: m.email,
        meta: m.role,
      })),
    [members],
  )

  const submit = form.handleSubmit(async (formValues) => {
    try {
      await mutation.mutateAsync({
        title: formValues.title,
        description: formValues.description || undefined,
        type: formValues.type,
        status: formValues.status,
        priority: formValues.priority,
        assigneeId: formValues.assigneeId ? formValues.assigneeId : null,
      })
      onOpenChange(false)
    } catch (error) {
      const apiError = applyServerErrors<CreateIssueFormValues>(
        error,
        form.setError,
      )
      if (apiError.fieldErrors.length === 0) {
        form.setError('root', { message: apiError.message })
      }
    }
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!mutation.isPending) {
          onOpenChange(nextOpen)
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Create issue</DialogTitle>
          <DialogDescription>
            Add a new issue to this project. Reporter is assigned automatically.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
          <FormField
            id="issue-title"
            label="Summary"
            error={form.formState.errors.title?.message}
            required
          >
            <Input
              id="issue-title"
              placeholder="Fix login redirect after session timeout"
              disabled={mutation.isPending}
              {...form.register('title')}
            />
          </FormField>

          <FormField
            id="issue-desc"
            label="Description"
            error={form.formState.errors.description?.message}
          >
            <Textarea
              id="issue-desc"
              rows={4}
              placeholder="Describe the context, acceptance criteria, or reproduction steps..."
              disabled={mutation.isPending}
              {...form.register('description')}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="issue-type" label="Type">
              <Select
                value={values.type ?? 'task'}
                onValueChange={(v) =>
                  form.setValue('type', v as CreateIssueFormValues['type'])
                }
                disabled={mutation.isPending}
              >
                <SelectTrigger id="issue-type" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ISSUE_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {formatIssueLabel(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField id="issue-status" label="Status">
              <Select
                value={values.status ?? defaultStatus}
                onValueChange={(v) =>
                  form.setValue('status', v as CreateIssueFormValues['status'])
                }
                disabled={mutation.isPending}
              >
                <SelectTrigger id="issue-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ISSUE_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {formatIssueLabel(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField id="issue-priority" label="Priority">
              <Select
                value={values.priority ?? 'medium'}
                onValueChange={(v) =>
                  form.setValue(
                    'priority',
                    v as CreateIssueFormValues['priority'],
                  )
                }
                disabled={mutation.isPending}
              >
                <SelectTrigger id="issue-priority" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ISSUE_PRIORITIES.map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {formatIssueLabel(priority)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField id="issue-assignee" label="Assignee">
              <SearchableUserSelect
                id="issue-assignee"
                options={memberOptions}
                value={values.assigneeId ?? ''}
                onChange={(userId) => form.setValue('assigneeId', userId)}
                allowUnassigned
                disabled={mutation.isPending}
                placeholder="Unassigned"
                searchPlaceholder="Search project members..."
                emptyMessage="No matching project members."
              />
            </FormField>
          </div>

          <FormAlert message={form.formState.errors.root?.message} />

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
              {mutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus />
                  Create issue
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
