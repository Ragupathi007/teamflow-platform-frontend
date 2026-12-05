import type { ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
  action?: ReactNode
  className?: string
}

export function ErrorState({ title = 'Something went wrong', message = 'We could not load this content. Please try again.', onRetry, action, className }: ErrorStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-lg border bg-card px-6 py-10 text-center', className)} role="alert">
      <div className="bg-destructive/10 text-destructive mb-4 flex size-10 items-center justify-center rounded-md">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="text-muted-foreground mt-1.5 max-w-sm text-sm leading-6">{message}</p>
      {onRetry || action ? (
        <div className="mt-5 flex items-center gap-2">
          {onRetry ? <Button variant="outline" size="sm" onClick={onRetry}><RefreshCw className="size-4" />Try again</Button> : null}
          {action}
        </div>
      ) : null}
    </div>
  )
}
