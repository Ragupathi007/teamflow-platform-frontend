import type { ReactNode } from 'react'
import { PageTransition } from '@/components/common/motion'
import { cn } from '@/lib/utils'

interface PageContainerProps {
  children: ReactNode
  size?: 'default' | 'wide' | 'full'
  className?: string
}

const sizeClasses = {
  default: 'max-w-[1200px]',
  wide: 'max-w-[1440px]',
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
        'mx-auto w-full px-4 py-5 sm:px-6 lg:px-8 lg:py-6',
        sizeClasses[size],
        className,
      )}
    >
      <PageTransition>{children}</PageTransition>
    </main>
  )
}
