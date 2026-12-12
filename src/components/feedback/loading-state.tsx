import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoadingStateProps {
  label?: string
  className?: string
}

export function LoadingState({
  label = 'Loading...',
  className,
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        'text-muted-foreground flex flex-col items-center justify-center gap-3 py-14 text-sm',
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <div className="bg-primary/10 flex size-10 items-center justify-center rounded-full">
        <Loader2 className="text-primary size-5 animate-spin" aria-hidden="true" />
      </div>
      <span className="font-medium">{label}</span>
    </div>
  )
}
