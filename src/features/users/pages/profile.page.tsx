import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import {
  CalendarDays,
  Loader2,
  LogOut,
  Mail,
  PanelLeft,
  Save,
  ShieldCheck,
  SlidersHorizontal,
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
import { useCurrentUser, useLogout } from '@/features/auth/auth.hooks'
import { toApiError } from '@/lib/api-error'
import { applyServerErrors } from '@/lib/form-errors'
import { setSidebarOpen } from '@/store/ui-slice'
import { useUpdateProfile, useUser } from '../users.hooks'
import {
  updateProfileSchema,
  type UpdateProfileFormValues,
} from '../users.schemas'

export function ProfilePage() {
  const dispatch = useAppDispatch()
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen)

  const { data: currentUser } = useCurrentUser()
  const userQuery = useUser(currentUser?.id)
  const profile = userQuery.data
  const updateMutation = useUpdateProfile()
  const logoutMutation = useLogout()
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
    if (!profile) return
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

  return (
    <PageContainer size="default">
      <PageHeader
        eyebrow="Account"
        title="Profile & Settings"
        description="Manage your personal information, workspace preferences, and active session."
      />

      <Tabs defaultValue="profile" className="space-y-5">
        <TabsList variant="line" className="w-full justify-start">
          <TabsTrigger value="profile">
            <UserRound />
            Profile
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <SlidersHorizontal />
            Preferences
          </TabsTrigger>
          <TabsTrigger value="security">
            <ShieldCheck />
            Security &amp; Session
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
            <Card className="h-fit py-0">
              <CardHeader className="items-center border-b py-6 text-center">
                <UserAvatar name={profile.name} size="lg" />
                <div className="mt-2.5 space-y-1">
                  <CardTitle className="text-base">{profile.name}</CardTitle>
                  <CardDescription className="truncate text-xs">
                    {profile.email}
                  </CardDescription>
                </div>
                <Badge variant="success" className="mx-auto mt-1.5">
                  Active Member
                </Badge>
              </CardHeader>
              <CardContent className="px-5 py-2">
                <DetailList>
                  <DetailRow icon={Mail} label="Email">
                    <span className="max-w-[165px] truncate text-xs font-normal">
                      {profile.email}
                    </span>
                  </DetailRow>
                  <DetailRow icon={CalendarDays} label="Joined">
                    <span className="text-xs tabular-nums">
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
                <CardContent className="space-y-4 p-6">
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

        <TabsContent value="preferences">
          <Card className="py-0">
            <CardHeader className="border-b py-4">
              <CardTitle className="text-base">Navigation &amp; layout</CardTitle>
              <CardDescription>
                Customize your workspace navigation behavior on desktop screens.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 text-primary mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-sm">
                    <PanelLeft className="size-4" aria-hidden="true" />
                  </div>
                  <div className="space-y-0.5">
                    <Label htmlFor="sidebar-expanded-switch">
                      Expanded sidebar by default
                    </Label>
                    <p className="text-muted-foreground text-xs">
                      Show full navigation labels and workspace projects in the left sidebar.
                    </p>
                  </div>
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
        </TabsContent>

        <TabsContent value="security">
          <Card className="py-0">
            <CardHeader className="border-b py-4">
              <CardTitle className="text-base">Session &amp; authentication</CardTitle>
              <CardDescription>
                Your session is authenticated via signed JWT bearer tokens.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="border-border bg-surface-subtle/70 flex flex-col gap-3 rounded-md border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-foreground text-sm font-semibold">
                      Current browser session
                    </span>
                    <Badge variant="success">Authenticated</Badge>
                  </div>
                  <p className="text-muted-foreground mt-1 text-xs">
                    Signed in as {profile.email}. Real-time notifications are connected over authenticated WebSocket.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                >
                  {logoutMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <LogOut />
                  )}
                  Sign out
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}
