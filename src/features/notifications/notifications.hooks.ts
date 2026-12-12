import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '@/features/auth/auth.hooks';
import {
    getNotificationsRequest,
    markNotificationReadRequest,
    markAllReadRequest,
    deleteNotificationRequest,
} from './notifications.api';
import { useAppDispatch } from '@/app/hooks';
import { setNotifications, setUnreadCount } from '@/app/store/notification-slice';

export interface UseNotificationsOptions {
    limit?: number;
    offset?: number;
    enabled?: boolean;
}

export function useNotifications(
    options: UseNotificationsOptions = {},
) {
    const { data: currentUser } = useCurrentUser();
    const dispatch = useAppDispatch();
    const queryClient = useQueryClient();

    const queryKey = ['notifications', currentUser?.id, options];

    const { data, isLoading, isError, error } = useQuery({
        queryKey: queryKey,
        queryFn: async () => {
            if (!currentUser) throw new Error('User not authenticated');
            const result = await getNotificationsRequest({
                limit: options.limit,
                offset: options.offset,
            });
            return result;
        },
        enabled: Boolean(currentUser && options.enabled !== false),
        staleTime: 60_000,
    });

    // Sync on mount / refetch
    useQuery({
        queryKey: ['unreadCount', currentUser?.id],
        queryFn: async () => {
            if (!currentUser) return { count: 0 };
            const result = await getNotificationsRequest({ isRead: false, limit: 1 });
            dispatch(setUnreadCount(result.data.length));
            return { count: result.data.length };
        },
        enabled: Boolean(currentUser),
    });

    const markReadMutation = useMutation({
        mutationFn: (id: string) => markNotificationReadRequest(id),
        onSuccess: () => {
            dispatch(setNotifications((prev: Notification[]) => {
                return prev.map(n => n.id === n.id ? { ...n, isRead: true } : n);
            }));
            queryClient.invalidateQueries({ queryKey: ['notifications', currentUser?.id] });
        },
    });

    const markAllReadMutation = useMutation({
        mutationFn: () => markAllReadRequest(),
        onSuccess: () => {
            dispatch(setUnreadCount(0));
            dispatch(setNotifications((prev: Notification[]) =>
                prev.map(n => ({ ...n, isRead: true })),
            ));
            queryClient.invalidateQueries({ queryKey: ['notifications', currentUser?.id] });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteNotificationRequest(id),
        onSuccess: () => {
            dispatch(setNotifications((prev: Notification[]) => prev.filter(n => true)));
            queryClient.invalidateQueries({ queryKey: ['notifications', currentUser?.id] });
        },
    });

    return {
        notifications: data?.data ?? [],
        total: data?.total ?? 0,
        isLoading,
        isError,
        error,
        markRead: markReadMutation.mutate,
        markAllRead: markAllReadMutation.mutate,
        delete: deleteMutation.mutate,
    };
}
