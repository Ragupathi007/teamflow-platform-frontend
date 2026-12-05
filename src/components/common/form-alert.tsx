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
      className={cn('border-destructive/30 bg-destructive/5 py-2.5', className)}
    >
      <AlertCircle className="size-4" aria-hidden="true" />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
