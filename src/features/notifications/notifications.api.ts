import { api } from '@/lib/axios';
import { tokenStorage } from '@/lib/token-storage';

export interface Notification {
    id: string;
    type: string;
    title: string;
    message: string;
    entityType: string;
    entityId: string;
    createdAt: string;
    isRead: boolean;
}

export interface NotificationListParams {
    limit?: number;
    offset?: number;
    isRead?: boolean;
    type?: string;
}

export async function getNotificationsRequest(
    params: NotificationListParams = {},
): Promise<{ data: Notification[]; total: number }> {
    const { data } = await api.get<{ data: Notification[]; total: number }>(
        '/api/v1/notifications',
        { params },
    );
    return data;
}

export async function markNotificationReadRequest(
    notificationId: string,
): Promise<{ success: boolean }> {
    const { data } = await api.patch<{ success: boolean }>(
        `/api/v1/notifications/${notificationId}/read`,
    );
    return data;
}

export async function markAllReadRequest(): Promise<{ success: boolean; updatedCount: number }> {
    const { data } = await api.patch<{ success: boolean; updatedCount: number }>(
        '/api/v1/notifications/read-all',
    );
    return data;
}

export async function deleteNotificationRequest(
    notificationId: string,
): Promise<{ success: boolean }> {
    const { data } = await api.delete<{ success: boolean }>(
        `/api/v1/notifications/${notificationId}`,
    );
    return data;
}
