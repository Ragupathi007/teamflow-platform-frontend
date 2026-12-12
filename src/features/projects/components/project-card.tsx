import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import {
  ArrowRight,
  FolderKanban,
  KanbanSquare,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Project } from '../projects.types'

interface ProjectCardProps {
  project: Project
  workspaceId: string
}

export function ProjectCard({ project, workspaceId }: ProjectCardProps) {
  const totalIssues = project.totalIssues ?? 0
  const completedIssues = project.completedIssues ?? 0
  const progressPct =
    totalIssues > 0 ? Math.round((completedIssues / totalIssues) * 100) : 0

  return (
    <Card className="hover:border-primary/30 flex h-full flex-col justify-between gap-3.5 py-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]">
      <CardHeader className="px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="bg-secondary/10 text-secondary flex size-10 shrink-0 items-center justify-center rounded-sm">
            <FolderKanban className="size-4.5" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-1.5">
            {project.workspaceName ? (
              <Badge variant="neutral" className="max-w-32 truncate">
                {project.workspaceName}
              </Badge>
            ) : null}
            <Badge variant="outline" className="font-mono text-[11px]">
              {project.key}
            </Badge>
          </div>
        </div>
        <CardTitle className="mt-3 line-clamp-1 text-sm font-semibold">
          <Link
            to={`/workspaces/${workspaceId}/projects/${project.id}`}
            className="hover:text-primary transition-colors"
          >
            {project.name}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2 min-h-9 text-xs leading-relaxed">
          {project.description || 'No description provided.'}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3.5 px-5">
        {typeof project.totalIssues === 'number' ? (
          <div className="bg-surface-subtle/70 border-border/70 rounded-sm border p-3">
            <div className="flex items-center justify-between text-[11px] tabular-nums">
              <span className="text-muted-foreground font-medium">
                {completedIssues} / {totalIssues} issues done
              </span>
              <span className="text-foreground font-semibold">
                {progressPct}%
              </span>
            </div>
            <Progress value={progressPct} className="mt-2 h-1.5" />
          </div>
        ) : null}

        <div className="border-border flex items-center justify-between gap-2 border-t pt-3.5">
          <div className="text-muted-foreground flex min-w-0 items-center gap-3 text-[11px] tabular-nums">
            {typeof project.memberCount === 'number' ? (
              <span className="flex items-center gap-1">
                <Users className="size-3.5" />
                {project.memberCount}
              </span>
            ) : null}
            <span className="truncate">
              Updated{' '}
              {formatDistanceToNow(new Date(project.updatedAt), {
                addSuffix: true,
              })}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-7 px-2.5 text-xs"
            >
              <Link
                to={`/workspaces/${workspaceId}/projects/${project.id}/issues`}
              >
                <KanbanSquare className="size-3.5" />
                Board
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon-sm"
              className="size-7"
            >
              <Link to={`/workspaces/${workspaceId}/projects/${project.id}`}>
                <ArrowRight className="size-3.5" />
                <span className="sr-only">Open {project.name}</span>
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
