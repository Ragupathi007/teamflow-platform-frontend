import { useState } from 'react'
import { Outlet, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { AppTopbar } from '@/components/layout/app-topbar'
import { CommandPalette } from '@/components/layout/command-palette'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { setMobileSidebarOpen } from '@/store/ui-slice'

export function AppShell() {
  const dispatch = useAppDispatch()
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen)
  const mobileSidebarOpen = useAppSelector(
    (state) => state.ui.mobileSidebarOpen,
  )
  const [commandOpen, setCommandOpen] = useState(false)
  const params = useParams<{ workspaceId?: string }>()

  return (
    <div className="bg-background flex h-svh overflow-hidden">
      <AppSidebar collapsed={!sidebarOpen} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppTopbar
          onMobileMenuClick={() => dispatch(setMobileSidebarOpen(true))}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>

      <Sheet
        open={mobileSidebarOpen}
        onOpenChange={(open) => dispatch(setMobileSidebarOpen(open))}
      >
        <SheetContent
          side="left"
          className="w-72 p-0 sm:max-w-xs"
          showCloseButton={false}
        >
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <AppSidebar
            mobile
            onNavigate={() => dispatch(setMobileSidebarOpen(false))}
          />
        </SheetContent>
      </Sheet>

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        activeWorkspaceId={params.workspaceId}
      />
    </div>
  )
}
