import type { ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'

interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="bg-background min-h-svh lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(420px,0.9fr)]">
      <aside className="hidden border-r bg-[#0f1f3d] px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="bg-primary flex size-9 items-center justify-center rounded text-sm font-bold">TF</div>
            <div>
              <div className="text-base font-semibold tracking-tight">TeamFlow</div>
              <div className="text-sm text-white/65">Project management for product teams</div>
            </div>
          </div>

          <div className="mt-16 max-w-lg">
            <p className="text-sm font-medium text-[#8fb3ff]">Plan. Track. Ship.</p>
            <h2 className="mt-3 text-4xl font-semibold leading-tight tracking-tight">A clear workspace for every team.</h2>
            <p className="mt-4 max-w-md text-base leading-7 text-white/72">
              Organize workspaces, manage projects, and track issues with a workflow your team can understand at a glance.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {['Workspace and project organization', 'Issue tracking with status and priority', 'Role-based collaboration for teams'].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-white/82">
                <CheckCircle2 className="size-4 text-[#7ee2b8]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 text-sm text-white/55">
          TeamFlow keeps work visible without the clutter.
        </div>
      </aside>

      <main className="flex min-h-svh items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded text-sm font-bold">TF</div>
            <span className="text-lg font-semibold tracking-tight">TeamFlow</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
            <p className="text-muted-foreground mt-2 text-sm leading-6">{description}</p>
          </div>

          <div className="rounded-lg border bg-card px-6 py-6 shadow-[0_1px_2px_rgba(9,30,66,0.08)]">
            {children}
          </div>

          {footer ? <div className="mt-5">{footer}</div> : null}
        </div>
      </main>
    </div>
  )
}
