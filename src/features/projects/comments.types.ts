export interface Comment {
  id: string
  issueId: string
  userId: string
  content: string
  authorName: string
  authorEmail: string
  createdAt: string
  updatedAt: string
}

export interface CreateCommentRequest {
  content: string
}

export interface UpdateCommentRequest {
  content: string
}
