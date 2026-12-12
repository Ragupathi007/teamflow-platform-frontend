import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'

interface FormAlertProps {
  message?: string | null
  className?: string
}

export function FormAlert({ message, className }: FormAlertProps) {
  if (!message) {
    return null
  }

  return (
    <Alert
      variant="destructive"
      className={cn(
        'border-error/25 bg-error/8 text-error rounded-sm py-2.5',
        className,
      )}
    >
      <AlertCircle className="size-4" aria-hidden="true" />
      <AlertDescription className="text-error">{message}</AlertDescription>
    </Alert>
  )
}
