import type { ReactNode } from 'react'
import { PageTransition } from '@/components/common/motion'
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
        'mx-auto w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-7',
        sizeClasses[size],
        className,
      )}
    >
      <PageTransition>{children}</PageTransition>
    </main>
  )
}
