import type { ReactNode } from 'react'
import { CheckCircle2, KanbanSquare, Layers3, ShieldCheck } from 'lucide-react'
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
    title: 'Structured workspaces',
    detail: 'Keep teams, roles, and projects cleanly separated.',
  },
  {
    icon: KanbanSquare,
    title: 'Visual issue workflows',
    detail: 'Move work from backlog to done on a fast Kanban board.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based permissions',
    detail: 'Clear workspace and project access controls for every member.',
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
      <aside className="hidden border-r border-slate-800 bg-slate-950 px-10 py-10 text-slate-50 lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-md text-xs font-bold tracking-tight">
              TF
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">
                TeamFlow
              </div>
              <div className="text-xs text-slate-400">
                Project &amp; issue tracking
              </div>
            </div>
          </div>

          <div className="mt-16 max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-md border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-blue-400">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              <span>Plan · Track · Ship</span>
            </div>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-white xl:text-4xl">
              Focused project delivery for engineering teams.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
              Organize workspaces, align project members, and move issues across
              your workflow without unnecessary clutter.
            </p>
          </div>

          <div className="mt-10 max-w-md space-y-3">
            {highlights.map(({ icon: Icon, title: itemTitle, detail }) => (
              <div
                key={itemTitle}
                className="flex items-start gap-3 rounded-lg border border-slate-800/90 bg-slate-900/60 px-4 py-3"
              >
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-blue-500/10 text-blue-400">
                  <Icon className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-100">
                    {itemTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-800/80 pt-5 text-xs text-slate-500">
          TeamFlow — clarity across every workspace and sprint.
        </div>
      </aside>

      <main className="flex min-h-svh items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md text-xs font-bold">
              TF
            </div>
            <span className="text-base font-semibold tracking-tight">
              TeamFlow
            </span>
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
            <CardContent className="p-6">{children}</CardContent>
          </Card>

          {footer ? <div className="mt-5">{footer}</div> : null}
        </div>
      </main>
    </div>
  )
}
