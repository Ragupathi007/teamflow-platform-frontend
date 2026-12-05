import type { UpdatedUserProfile, UserProfile } from '@/types/user'

export type { UpdatedUserProfile, UserProfile }

export interface UserSummary {
  id: string
  name: string
  email: string
}

export interface UpdateUserRequest {
  name?: string
  email?: string
}
