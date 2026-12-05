import { useMemo, useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { getInitials } from '@/lib/initials'
import { cn } from '@/lib/utils'

export interface SearchableUserOption {
  id: string
  name: string
  email: string
  meta?: string
}

interface SearchableUserSelectProps {
  id: string
  options: SearchableUserOption[]
  value: string
  onChange: (userId: string) => void
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  disabled?: boolean
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
}

export function SearchableUserSelect({
  id,
  options,
  value,
  onChange,
  loading,
  error,
  onRetry,
  disabled,
  placeholder = 'Select a user',
  searchPlaceholder = 'Search by name or email',
  emptyMessage = 'No users found.',
}: SearchableUserSelectProps) {
  const [open, setOpen] = useState(false)

  const selected = useMemo(() => options.find((o) => o.id === value), [options, value])

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled || loading}
            className="w-full justify-between font-normal"
          >
            {selected ? (
              <span className="flex min-w-0 items-center gap-2">
                <Avatar className="size-5 shrink-0">
                  <AvatarFallback className="text-[9px]">{getInitials(selected.name)}</AvatarFallback>
                </Avatar>
                <span className="truncate">{selected.name}</span>
                <span className="text-muted-foreground truncate text-xs">{selected.email}</span>
              </span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] min-w-[320px] p-0" align="start">
          <Command>
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList>
              {loading ? (
                <div className="space-y-2 p-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : error ? (
                <div className="p-3 text-sm">
                  <p className="text-destructive">{error}</p>
                  {onRetry ? (
                    <Button type="button" variant="outline" size="sm" className="mt-2" onClick={onRetry}>
                      Try again
                    </Button>
                  ) : null}
                </div>
              ) : (
                <>
                  <CommandEmpty>{emptyMessage}</CommandEmpty>
                  <CommandGroup>
                    {options.map((option) => (
                      <CommandItem
                        key={option.id}
                        value={`${option.name} ${option.email}`}
                        onSelect={() => {
                          onChange(option.id)
                          setOpen(false)
                        }}
                        className="items-start gap-3 py-2"
                      >
                        <Avatar className="mt-0.5 size-7 shrink-0">
                          <AvatarFallback className="text-[10px]">{getInitials(option.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{option.name}</div>
                          <div className="text-muted-foreground truncate text-xs">{option.email}</div>
                        </div>
                        {option.meta ? <span className="text-muted-foreground shrink-0 text-[11px] capitalize">{option.meta}</span> : null}
                        <Check className={cn('mt-1 size-4 shrink-0', value === option.id ? 'opacity-100' : 'opacity-0')} />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
