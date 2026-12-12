import { createSlice, PayloadAction } from '@reduxjs/toolkit'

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

interface NotificationState {
    items: Notification[];
    unreadCount: number;
}

const initialState: NotificationState = {
    items: [],
    unreadCount: 0,
}

const notificationSlice = createSlice({
    name: 'notification',
    initialState,
    reducers: {
        setNotifications(state, action: PayloadAction<Notification[]>) {
            state.items = action.payload;
            state.unreadCount = action.payload.filter(n => !n.isRead).length;
        },
        setUnreadCount(state, action: PayloadAction<number>) {
            state.unreadCount = action.payload;
        },
    },
})

export const { setNotifications, setUnreadCount } = notificationSlice.actions;
export const notificationReducer = notificationSlice.reducer;
