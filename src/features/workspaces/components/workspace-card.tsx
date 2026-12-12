import { formatDistanceToNow } from 'date-fns'
import {
  Building2,
  FolderKanban,
  MoreHorizontal,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { WorkspaceWithRole } from '../workspaces.types'
import { WorkspaceRoleBadge } from './workspace-role-badge'

interface WorkspaceCardProps {
  workspace: WorkspaceWithRole
  onEdit: (workspace: WorkspaceWithRole) => void
  onDelete: (workspace: WorkspaceWithRole) => void
}

export function WorkspaceCard({
  workspace,
  onEdit,
  onDelete,
}: WorkspaceCardProps) {
  const canEdit = workspace.role === 'owner' || workspace.role === 'admin'
  const canDelete = workspace.role === 'owner'

  return (
    <Card className="group hover:border-primary/30 relative gap-3.5 py-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]">
      <Link
        to={`/workspaces/${workspace.id}`}
        className="focus-visible:ring-primary absolute inset-0 z-0 rounded-lg focus-visible:ring-2 focus-visible:outline-none"
        aria-label={`Open ${workspace.name}`}
      />

      <CardHeader className="pointer-events-none relative z-10 px-5 pr-12">
        <div className="flex items-start gap-3">
          <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-sm">
            <Building2 className="size-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate text-sm font-semibold">
              {workspace.name}
            </CardTitle>
            <CardDescription className="mt-0.5 truncate font-mono text-xs">
              /{workspace.slug}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pointer-events-none relative z-10 flex flex-1 flex-col px-5">
        <p className="text-muted-foreground line-clamp-2 min-h-10 text-xs leading-relaxed">
          {workspace.description || 'No description provided.'}
        </p>

        {(typeof workspace.projectCount === 'number' ||
          typeof workspace.memberCount === 'number') ? (
          <div className="text-muted-foreground mt-3 flex items-center gap-4 text-xs tabular-nums">
            {typeof workspace.projectCount === 'number' ? (
              <span className="flex items-center gap-1.5">
                <FolderKanban className="size-3.5 text-primary/80" />
                {workspace.projectCount}{' '}
                {workspace.projectCount === 1 ? 'project' : 'projects'}
              </span>
            ) : null}
            {typeof workspace.memberCount === 'number' ? (
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5 text-secondary/80" />
                {workspace.memberCount}{' '}
                {workspace.memberCount === 1 ? 'member' : 'members'}
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="border-border mt-4 flex items-center justify-between gap-3 border-t pt-3.5">
          <WorkspaceRoleBadge role={workspace.role} />
          <span className="text-muted-foreground truncate text-[11px] tabular-nums">
            Updated{' '}
            {formatDistanceToNow(new Date(workspace.updatedAt), {
              addSuffix: true,
            })}
          </span>
        </div>
      </CardContent>

      {canEdit || canDelete ? (
        <div className="absolute top-3.5 right-3.5 z-20">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:text-foreground"
                aria-label={`Actions for ${workspace.name}`}
              >
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {canEdit ? (
                <DropdownMenuItem onSelect={() => onEdit(workspace)}>
                  <Pencil />
                  Edit workspace
                </DropdownMenuItem>
              ) : null}
              {canDelete ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => onDelete(workspace)}
                  >
                    <Trash2 />
                    Delete workspace
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : null}
    </Card>
  )
}
