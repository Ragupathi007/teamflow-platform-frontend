import { useMemo, useState } from 'react'
import { Check, ChevronsUpDown, UserX } from 'lucide-react'
import { UserAvatar } from '@/components/common/user-avatar'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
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
  allowUnassigned?: boolean
  unassignedLabel?: string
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
  allowUnassigned = false,
  unassignedLabel = 'Unassigned',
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
                <UserAvatar name={selected.name} size="xs" />
                <span className="truncate">{selected.name}</span>
                <span className="text-muted-foreground hidden truncate text-xs sm:inline">{selected.email}</span>
              </span>
            ) : allowUnassigned && !value ? (
              <span className="text-muted-foreground flex items-center gap-2">
                <UserX className="size-3.5" aria-hidden="true" />
                <span>{unassignedLabel}</span>
              </span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) min-w-[300px] p-0" align="start">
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
                    {allowUnassigned ? (
                      <CommandItem
                        value="__unassigned__ unassigned"
                        onSelect={() => {
                          onChange('')
                          setOpen(false)
                        }}
                        className="items-center gap-2.5 py-2"
                      >
                        <div className="bg-muted text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-full">
                          <UserX className="size-3.5" aria-hidden="true" />
                        </div>
                        <span className="flex-1 text-sm font-medium">{unassignedLabel}</span>
                        <Check className={cn('size-4 shrink-0', !value ? 'opacity-100' : 'opacity-0')} />
                      </CommandItem>
                    ) : null}
                    {options.map((option) => (
                      <CommandItem
                        key={option.id}
                        value={`${option.name} ${option.email}`}
                        onSelect={() => {
                          onChange(option.id)
                          setOpen(false)
                        }}
                        className="items-center gap-2.5 py-2"
                      >
                        <UserAvatar name={option.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{option.name}</div>
                          <div className="text-muted-foreground truncate text-xs">{option.email}</div>
                        </div>
                        {option.meta ? <span className="text-muted-foreground shrink-0 text-[11px] capitalize">{option.meta}</span> : null}
                        <Check className={cn('size-4 shrink-0', value === option.id ? 'opacity-100' : 'opacity-0')} />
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
