import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toApiError } from '@/lib/api-error'
import { useCreateIssue } from '../../issues.hooks'
import type { ProjectMember } from '../../project-members.types'

const schema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(255, 'Title is too long'),
  description: z.string().trim().max(5000, 'Description is too long').optional(),
  type: z.enum(['task', 'bug', 'story', 'epic']),
  status: z.enum(['backlog', 'todo', 'in_progress', 'in_review', 'done']),
  priority: z.enum(['lowest', 'low', 'medium', 'high', 'highest']),
  assigneeId: z.string().optional(),
})

type Values = z.infer<typeof schema>

const defaultValues: Values = { title: '', description: '', type: 'task', status: 'todo', priority: 'medium', assigneeId: 'unassigned' }

export function IssueCreateDialog({ open, onOpenChange, projectId, members }: { open: boolean; onOpenChange: (open: boolean) => void; projectId: string; members: ProjectMember[] }) {
  const mutation = useCreateIssue(projectId)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues })
  const values = (useWatch({ control: form.control }) ?? defaultValues) as Values

  const submit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync({
        title: values.title,
        description: values.description || undefined,
        type: values.type,
        status: values.status,
        priority: values.priority,
        assigneeId: values.assigneeId === 'unassigned' ? null : values.assigneeId,
      })
      form.reset(defaultValues)
      onOpenChange(false)
    } catch (error) {
      const apiError = toApiError(error)
      form.setError('root', { message: apiError.message })
    }
  })

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!mutation.isPending) { onOpenChange(v); if (!v) form.reset() } }}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create issue</DialogTitle>
          <DialogDescription>Add a new issue to this project. Reporter is set automatically.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="issue-title">Summary</Label>
            <Input id="issue-title" placeholder="Fix login redirect" {...form.register('title')} />
            {form.formState.errors.title ? <p className="text-destructive text-sm">{form.formState.errors.title.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="issue-desc">Description</Label>
            <Textarea id="issue-desc" rows={5} placeholder="Describe the issue..." {...form.register('description')} />
            {form.formState.errors.description ? <p className="text-destructive text-sm">{form.formState.errors.description.message}</p> : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={values.type} onValueChange={(v) => form.setValue('type', v as Values['type'])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="task">Task</SelectItem>
                  <SelectItem value="bug">Bug</SelectItem>
                  <SelectItem value="story">Story</SelectItem>
                  <SelectItem value="epic">Epic</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={values.status} onValueChange={(v) => form.setValue('status', v as Values['status'])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="backlog">Backlog</SelectItem>
                  <SelectItem value="todo">Todo</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="in_review">In Review</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={values.priority} onValueChange={(v) => form.setValue('priority', v as Values['priority'])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="lowest">Lowest</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="highest">Highest</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Assignee</Label>
              <Select value={values.assigneeId} onValueChange={(v) => form.setValue('assigneeId', v)}>
                <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {members.map((m) => <SelectItem key={m.userId} value={m.userId}>{m.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          {form.formState.errors.root ? <p className="text-destructive text-sm">{form.formState.errors.root.message}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Creating...' : 'Create issue'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
