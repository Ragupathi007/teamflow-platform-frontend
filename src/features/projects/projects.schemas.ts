import { z } from 'zod'

export const projectFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Project name must contain at least 2 characters')
    .max(150, 'Project name cannot exceed 150 characters'),
  key: z
    .string()
    .trim()
    .min(2, 'Project key must contain at least 2 characters')
    .max(10, 'Project key cannot exceed 10 characters')
    .transform((value) => value.toUpperCase()),
  description: z
    .string()
    .trim()
    .max(1000, 'Description cannot exceed 1000 characters'),
})

export type ProjectFormValues = z.infer<typeof projectFormSchema>
