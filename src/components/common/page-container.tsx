import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageContainerProps {
  children: ReactNode
  size?: 'default' | 'wide' | 'full'
  className?: string
}

const sizeClasses = {
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
  full: 'max-w-none',
} as const

export function PageContainer({
  children,
  size = 'wide',
  className,
}: PageContainerProps) {
  return (
    <main
      className={cn(
        'mx-auto w-full px-4 py-6 sm:px-6',
        sizeClasses[size],
        className,
      )}
    >
      {children}
    </main>
  )
}
