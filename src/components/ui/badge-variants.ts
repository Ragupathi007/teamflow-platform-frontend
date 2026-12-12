import { cva } from 'class-variance-authority'

export const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        default:
          'border-primary/20 bg-primary/10 text-primary',
        secondary:
          'border-secondary/20 bg-secondary/10 text-secondary',
        neutral:
          'border-border bg-surface-subtle text-muted-foreground',
        destructive:
          'border-destructive/20 bg-destructive/10 text-destructive',
        success:
          'border-success/20 bg-success/10 text-success',
        warning:
          'border-warning/25 bg-warning/10 text-warning',
        info:
          'border-primary/20 bg-primary/10 text-primary',
        outline:
          'border-border bg-surface text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)
