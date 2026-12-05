import { z } from 'zod'

export const assignableWorkspaceMemberRoleSchema = z.enum(['admin', 'member'])

export const updateWorkspaceMemberSchema = z.object({
  role: assignableWorkspaceMemberRoleSchema,
})

export type UpdateWorkspaceMemberFormValues = z.infer<
  typeof updateWorkspaceMemberSchema
>
