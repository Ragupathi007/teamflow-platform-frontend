export type NotificationType =
    | 'WORKSPACE_MEMBER_ADDED'
    | 'WORKSPACE_ROLE_CHANGED'
    | 'WORKSPACE_MEMBER_REMOVED'
    | 'PROJECT_MEMBER_ADDED'
    | 'PROJECT_ROLE_CHANGED'
    | 'PROJECT_MEMBER_REMOVED'
    | 'ISSUE_ASSIGNED'
    | 'ISSUE_STATUS_CHANGED'
    | 'ISSUE_UPDATED'
    | 'COMMENT_ADDED'
    | 'USER_MENTIONED';

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    entityType: 'workspace' | 'project' | 'issue' | 'comment';
    entityId: string;
    createdAt: string;
    isRead: boolean;
}
