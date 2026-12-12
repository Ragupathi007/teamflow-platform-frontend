import { configureStore } from '@reduxjs/toolkit'
import { authReducer } from '@/features/auth/auth.slice'
import { notificationReducer } from '@/app/store/notification-slice'
import { uiReducer } from '@/store/ui-slice'

export const store = configureStore({
    notification: notificationReducer,
  reducer: {
    auth: authReducer,
    ui: uiReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
