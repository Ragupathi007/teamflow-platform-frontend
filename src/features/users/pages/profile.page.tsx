import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import {
  CalendarDays,
  Loader2,
  Mail,
  Monitor,
  Moon,
  Palette,
  Save,
  Sun,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { DetailList, DetailRow } from '@/components/common/detail-list'
import { EmptyState } from '@/components/common/empty-state'
import { FormAlert } from '@/components/common/form-alert'
import { FormField } from '@/components/common/form-field'
import { PageContainer } from '@/components/common/page-container'
import { PageHeader } from '@/components/common/page-header'
import { UserAvatar } from '@/components/common/user-avatar'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCurrentUser } from '@/features/auth/auth.hooks'
import { toApiError } from '@/lib/api-error'
import { applyServerErrors } from '@/lib/form-errors'
import { cn } from '@/lib/utils'
import { setSidebarOpen, setTheme, type Theme } from '@/store/ui-slice'
import { useUpdateProfile, useUser } from '../users.hooks'
import {
  updateProfileSchema,
  type UpdateProfileFormValues,
} from '../users.schemas'

export function ProfilePage() {
  const dispatch = useAppDispatch()
  const theme = useAppSelector((state) => state.ui.theme)
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen)

  const { data: currentUser } = useCurrentUser()
  const userQuery = useUser(currentUser?.id)
  const profile = userQuery.data
  const updateMutation = useUpdateProfile()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  })

  useEffect(() => {
    if (!profile) {
      return
    }

    reset({
      name: profile.name,
      email: profile.email,
    })
  }, [profile, reset])

  const onSubmit = handleSubmit((values) => {
    setFormError(null)

    updateMutation.mutate(values, {
      onSuccess: (updated) => {
        reset({
          name: updated.name,
          email: updated.email,
        })
      },
      onError: (error) => {
        const apiError = applyServerErrors<UpdateProfileFormValues>(
          error,
          setError,
        )
        const emailConflict = apiError.status === 409

        if (emailConflict) {
          setError('email', {
            type: 'server',
            message: apiError.message,
          })
        }

        const hasFieldError =
          emailConflict ||
          apiError.fieldErrors.some(
            (fieldError) =>
              fieldError.field === 'name' || fieldError.field === 'email',
          )

        setFormError(hasFieldError ? null : apiError.message)
        toast.error(apiError.message)
      },
    })
  })

  if (!currentUser || userQuery.isLoading) {
    return (
      <PageContainer>
        <LoadingState label="Loading profile..." />
      </PageContainer>
    )
  }

  if (userQuery.isError) {
    return (
      <PageContainer>
        <ErrorState
          message={toApiError(userQuery.error).message}
          onRetry={() => void userQuery.refetch()}
        />
      </PageContainer>
    )
  }

  if (!profile) {
    return (
      <PageContainer>
        <EmptyState
          icon={UserRound}
          title="Profile unavailable"
          description="We could not find your profile information."
        />
      </PageContainer>
    )
  }

  const themeOptions: {
    value: Theme
    label: string
    description: string
    icon: typeof Sun
  }[] = [
    {
      value: 'light',
      label: 'Light',
      description: 'Crisp high-contrast daylight workspace',
      icon: Sun,
    },
    {
      value: 'dark',
      label: 'Dark',
      description: 'Low-glare dark slate interface',
      icon: Moon,
    },
    {
      value: 'system',
      label: 'System',
      description: 'Automatically match your OS appearance',
      icon: Monitor,
    },
  ]

  return (
    <PageContainer size="default">
      <PageHeader
        eyebrow="Account"
        title="Profile & Settings"
        description="Manage your personal information, sign-in email, and interface preferences."
      />

      <Tabs defaultValue="profile" className="space-y-5">
        <TabsList variant="line" className="w-full justify-start border-b">
          <TabsTrigger value="profile">
            <UserRound />
            Profile
          </TabsTrigger>
          <TabsTrigger value="appearance">
            <Palette />
            Appearance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
            <Card className="h-fit py-0">
              <CardHeader className="items-center border-b py-6 text-center">
                <UserAvatar name={profile.name} size="lg" />
                <div className="mt-2 space-y-1">
                  <CardTitle className="text-base">{profile.name}</CardTitle>
                  <CardDescription className="truncate text-xs">
                    {profile.email}
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="mx-auto mt-1">
                  Active Member
                </Badge>
              </CardHeader>
              <CardContent className="px-5 py-2">
                <DetailList>
                  <DetailRow icon={Mail} label="Email">
                    <span className="max-w-[160px] truncate text-xs font-normal">
                      {profile.email}
                    </span>
                  </DetailRow>
                  <DetailRow icon={CalendarDays} label="Joined">
                    <span className="text-xs">
                      {format(new Date(profile.createdAt), 'MMM d, yyyy')}
                    </span>
                  </DetailRow>
                </DetailList>
              </CardContent>
            </Card>

            <Card className="py-0">
              <CardHeader className="border-b py-4">
                <CardTitle className="text-base">Personal information</CardTitle>
                <CardDescription>
                  Update your display name or email address used to sign in.
                </CardDescription>
              </CardHeader>

              <form onSubmit={onSubmit} noValidate>
                <CardContent className="space-y-4 p-5">
                  <FormField
                    id="name"
                    label="Full name"
                    error={errors.name?.message}
                    required
                  >
                    <Input
                      id="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Ada Lovelace"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                      {...register('name')}
                    />
                  </FormField>

                  <FormField
                    id="email"
                    label="Email"
                    error={errors.email?.message}
                    hint="Changing your email changes how you sign in."
                    required
                  >
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? 'email-error' : 'email-hint'
                      }
                      {...register('email')}
                    />
                  </FormField>

                  <FormAlert message={formError} />
                </CardContent>

                <CardFooter className="justify-end gap-2 border-t py-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!isDirty || updateMutation.isPending}
                    onClick={() =>
                      reset({
                        name: profile.name,
                        email: profile.email,
                      })
                    }
                  >
                    Discard
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!isDirty || updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <Save />
                    )}
                    Save changes
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="appearance">
          <div className="space-y-6">
            <Card className="py-0">
              <CardHeader className="border-b py-4">
                <CardTitle className="text-base">Theme</CardTitle>
                <CardDescription>
                  Choose how TeamFlow looks on this device.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 p-5 sm:grid-cols-3">
                {themeOptions.map(
                  ({ value, label, description, icon: Icon }) => {
                    const active = theme === value
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => dispatch(setTheme(value))}
                        aria-pressed={active}
                        className={cn(
                          'flex flex-col items-start rounded-lg border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                          active
                            ? 'border-primary bg-accent/60'
                            : 'hover:bg-muted/50',
                        )}
                      >
                        <div className="flex w-full items-center justify-between">
                          <Icon
                            className={cn(
                              'size-4',
                              active ? 'text-primary' : 'text-muted-foreground',
                            )}
                          />
                          {active ? (
                            <Badge variant="default" className="text-[10px]">
                              Active
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-3 text-sm font-semibold">{label}</p>
                        <p className="text-muted-foreground mt-0.5 text-xs">
                          {description}
                        </p>
                      </button>
                    )
                  },
                )}
              </CardContent>
            </Card>

            <Card className="py-0">
              <CardHeader className="border-b py-4">
                <CardTitle className="text-base">Navigation layout</CardTitle>
                <CardDescription>
                  Customize workspace sidebar behavior on desktop.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="sidebar-expanded-switch">
                      Expanded sidebar
                    </Label>
                    <p className="text-muted-foreground text-xs">
                      Show full workspace and project names in the left sidebar.
                    </p>
                  </div>
                  <Switch
                    id="sidebar-expanded-switch"
                    checked={sidebarOpen}
                    onCheckedChange={(checked) =>
                      dispatch(setSidebarOpen(checked))
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}
