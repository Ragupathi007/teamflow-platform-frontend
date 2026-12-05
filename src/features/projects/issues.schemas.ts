import { z } from 'zod'

export const issueTypeSchema = z.enum(['task', 'bug', 'story', 'epic'])
export const issueStatusSchema = z.enum([
  'backlog',
  'todo',
  'in_progress',
  'in_review',
  'done',
])
export const issuePrioritySchema = z.enum([
  'lowest',
  'low',
  'medium',
  'high',
  'highest',
])

export const createIssueSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(255, 'Title cannot exceed 255 characters'),
  description: z
    .string()
    .trim()
    .max(5000, 'Description cannot exceed 5000 characters')
    .optional(),
  type: issueTypeSchema,
  status: issueStatusSchema,
  priority: issuePrioritySchema,
  assigneeId: z.string().optional(),
})

export type CreateIssueFormValues = z.infer<typeof createIssueSchema>
