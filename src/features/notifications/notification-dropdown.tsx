import { useSelector } from 'react-redux'
import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { useAppDispatch } from '@/app/hooks'
import { useQuery } from '@tanstack/react-query'
import { getNotificationsRequest } from '@/features/notifications/notifications.api'
import { setNotifications, setUnreadCount } from '@/app/store/notification-slice'
import { Popover, PopoverTrigger } from '@/components/ui/popover'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

export function NotificationDropdown() {
    const { data: user } = useCurrentUser()
    const dispatch = useAppDispatch()
    const [search, setSearch] = useState('')

    const { data: notifications, isLoading } = useQuery(
        ['notifications', user?.id],
        async () => {
            if (!user) return { data: [], total: 0 }
            return await getNotificationsRequest({ limit: 20, isRead: false })
        },
        enabled: Boolean(user),
    )

    useEffect(() => {
        if (notifications) {
            dispatch(setUnreadCount(notifications.length))
            dispatch(setNotifications(notifications))
        }
    }, [notifications])

    useEffect(() => {
        if (user) {
            dispatch(getNotificationsRequest({ limit: 20, isRead: false }))
        }
    }, [user, dispatch])

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Notifications">
                    <Bell className="size-4" />
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <span className="text-sm font-semibold">Notifications</span>
                    <span className="text-muted-foreground text-xs">Inbox</span>
                </div>
                {isLoading ? (
                    <div className="px-4 py-8 text-center"><span className="size-5 animate-spin" /></div>
                ) : notifications ? (
                    <div className="px-4 py-8">
                        {notifications.length === 0 ? (
                            <p className="text-center text-muted-foreground">You're all caught up</p>
                        ) : (
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                                {notifications.map((notif) => (
                                    <div
                                        key={notif.id}
                                        className="flex items-start gap-2 border-b last:border-0 py-1 hover:bg-muted/30 cursor-pointer"
                                    >
                                        <span className="text-xs text-muted-foreground">{new Date(notif.createdAt).toLocaleDateString()}</span>
                                        <h4 className="font-medium truncate">{notif.title}</h4>
                                        <p className="text-xs text-muted-foreground truncate">{notif.message}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="px-4 py-8 text-center"><p className="text-muted-foreground">Loading...</p></div>
                )}
            </PopoverContent>
        </Popover>
    )
}
