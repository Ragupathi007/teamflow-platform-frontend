import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials } from '@/lib/initials'
import { cn } from '@/lib/utils'

interface UserAvatarProps {
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  shape?: 'circle' | 'rounded'
  className?: string
}

const sizeMap = {
  xs: 'size-5 text-[9px]',
  sm: 'size-7 text-[11px]',
  md: 'size-8 text-xs',
  lg: 'size-14 text-base',
} as const

export function UserAvatar({
  name,
  size = 'sm',
  shape = 'circle',
  className,
}: UserAvatarProps) {
  const radiusClass = shape === 'rounded' ? 'rounded-sm' : 'rounded-full'

  return (
    <Avatar className={cn(sizeMap[size], radiusClass, 'shrink-0', className)}>
      <AvatarFallback
        className={cn(
          radiusClass,
          'bg-primary/12 text-primary font-semibold tracking-tight',
          sizeMap[size],
        )}
      >
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
