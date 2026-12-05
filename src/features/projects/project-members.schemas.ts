import { z } from 'zod'

export const projectMemberRoleSchema = z.enum(['lead', 'admin', 'member', 'viewer'])

export const addProjectMemberSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .max(255, 'Email must not exceed 255 characters'),
  role: projectMemberRoleSchema.default('member'),
})

export type AddProjectMemberFormValues = z.infer<typeof addProjectMemberSchema>
