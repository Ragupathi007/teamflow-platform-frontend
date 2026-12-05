import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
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
import { applyServerErrors } from '@/lib/form-errors'
import { useAddProjectMember } from '../project-members.hooks'
import { addProjectMemberSchema, type AddProjectMemberFormValues } from '../project-members.schemas'
import type { ProjectMemberRole } from '../project-members.types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  canAssignPrivilegedRoles: boolean
}

const ROLE_OPTIONS: { value: ProjectMemberRole; label: string }[] = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'member', label: 'Member' },
  { value: 'admin', label: 'Admin' },
  { value: 'lead', label: 'Lead' },
]

export function ProjectMemberAddDialog({ open, onOpenChange, projectId, canAssignPrivilegedRoles }: Props) {
  const addMutation = useAddProjectMember(projectId)
  const [formError, setFormError] = useState<string | null>(null)
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<AddProjectMemberFormValues>({
    resolver: zodResolver(addProjectMemberSchema) as any,
    defaultValues: { email: '', role: 'member' },
  })

  useEffect(() => { if (open) reset({ email: '', role: 'member' }) }, [open, reset])

  const handleOpenChange = (nextOpen: boolean) => {
    if (addMutation.isPending) return
    if (!nextOpen) setFormError(null)
    onOpenChange(nextOpen)
  }

  const onSubmit = handleSubmit((values) => {
    setFormError(null)
    addMutation.mutate(values as AddProjectMemberFormValues, {
      onSuccess: () => onOpenChange(false),
      onError: (error) => {
        const apiError = applyServerErrors<AddProjectMemberFormValues>(error, setError)
        const hasFieldError = apiError.fieldErrors.some((f) => f.field === 'email' || f.field === 'role')
        setFormError(hasFieldError ? null : apiError.message)
        toast.error(apiError.message)
      },
    })
  })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add project member</DialogTitle>
          <DialogDescription>Add a workspace member to this project by email.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormField id="project-member-email" label="Email" error={errors.email?.message} hint="User must already be in this workspace." required>
            <Input id="project-member-email" type="email" autoComplete="off" placeholder="grace@example.com" aria-invalid={Boolean(errors.email)} {...register('email')} />
          </FormField>
          <FormField id="project-member-role" label="Role" error={errors.role?.message} hint={canAssignPrivilegedRoles ? 'Only the workspace owner can assign lead/admin.' : 'You can assign member or viewer.'}>
            <select id="project-member-role" className="border-input focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm" {...register('role')}>
              {ROLE_OPTIONS.filter((o) => canAssignPrivilegedRoles || (o.value !== 'lead' && o.value !== 'admin')).map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </FormField>
          {formError ? <div role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">{formError}</div> : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={addMutation.isPending} onClick={() => handleOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={addMutation.isPending}>{addMutation.isPending ? <Loader2 className="animate-spin" /> : <UserPlus />}Add member</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
