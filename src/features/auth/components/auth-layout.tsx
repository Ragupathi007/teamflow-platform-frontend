import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  BellRing,
  CheckCircle2,
  KanbanSquare,
  Layers3,
  ShieldCheck,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

const highlights = [
  {
    icon: Layers3,
    title: 'Multi-workspace architecture',
    detail: 'Isolate teams, projects, and roles with crisp clarity.',
  },
  {
    icon: KanbanSquare,
    title: 'Fluid Kanban & list workflows',
    detail: 'Track backlog, reviews, and sprint velocity in real time.',
  },
  {
    icon: BellRing,
    title: 'Instant activity & notifications',
    detail: 'Stay synced on assignments, status updates, and mentions.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access controls',
    detail: 'Granular workspace and project permissions out of the box.',
  },
] as const

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="bg-background min-h-svh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(440px,0.95fr)]">
      {/* Left Brand Panel (#020119) */}
      <aside className="bg-sidebar text-sidebar-foreground relative hidden overflow-hidden border-r border-white/10 px-10 py-10 lg:flex lg:flex-col lg:justify-between xl:px-14">
        {/* Subtle ambient gradient accents matching #4F6BFF & #8B5CF6 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-[#4F6BFF]/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 size-80 rounded-full bg-[#8B5CF6]/16 blur-3xl"
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-gradient-to-br from-[#4F6BFF] to-[#8B5CF6] text-xs font-bold tracking-tight text-white shadow-md">
              TF
            </div>
            <div>
              <div className="text-base font-semibold tracking-tight text-white">
                TeamFlow
              </div>
              <div className="text-xs text-[#98A0AB]">
                Workspace &amp; Project Suite
              </div>
            </div>
          </div>

          <div className="mt-14 max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#4F6BFF]/30 bg-[#4F6BFF]/12 px-3 py-1 text-xs font-medium text-[#8BA0FF]">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              <span>Plan · Track · Ship</span>
            </div>
            <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight text-white xl:text-4xl">
              Ship high-impact work with zero operational friction.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#98A0AB]">
              Unite workspaces, project roadmaps, issue boards, and real-time
              team collaboration inside one calm, structured SaaS workspace.
            </p>
          </div>

          <div className="mt-10 grid max-w-lg gap-3">
            {highlights.map(({ icon: Icon, title: itemTitle, detail }) => (
              <div
                key={itemTitle}
                className="flex items-start gap-3.5 rounded-md border border-white/10 bg-white/[0.04] px-4 py-3.5 backdrop-blur-xs transition-colors hover:bg-white/[0.07]"
              >
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-sm bg-[#4F6BFF]/18 text-[#8BA0FF]">
                  <Icon className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">{itemTitle}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#98A0AB]">
                    {detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-[#98A0AB]">
          <span>TeamFlow Platform</span>
          <span>Workspaces · Projects · Issues</span>
        </div>
      </aside>

      {/* Right Form Canvas (#EFF3EE) */}
      <main className="flex min-h-svh items-center justify-center px-5 py-10 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[420px]"
        >
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-md bg-gradient-to-br from-[#4F6BFF] to-[#8B5CF6] text-xs font-bold text-white shadow-sm">
              TF
            </div>
            <div>
              <span className="text-foreground block text-base font-semibold tracking-tight">
                TeamFlow
              </span>
              <span className="text-muted-foreground block text-xs">
                Workspace &amp; Project Suite
              </span>
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-foreground text-2xl font-semibold tracking-tight">
              {title}
            </h1>
            <p className="text-muted-foreground mt-1.5 text-sm leading-6">
              {description}
            </p>
          </div>

          <Card className="py-0">
            <CardContent className="p-6 sm:p-7">{children}</CardContent>
          </Card>

          {footer ? <div className="mt-5">{footer}</div> : null}
        </motion.div>
      </main>
    </div>
  )
}
