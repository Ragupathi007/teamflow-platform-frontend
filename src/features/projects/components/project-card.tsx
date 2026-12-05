import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { ArrowRight, FolderKanban, KanbanSquare } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { Project } from '../projects.types'

interface ProjectCardProps {
  project: Project
  workspaceId: string
}

export function ProjectCard({ project, workspaceId }: ProjectCardProps) {
  return (
    <Card className="hover:border-foreground/20 flex h-full flex-col justify-between gap-3 py-4 transition-colors">
      <CardHeader className="px-4">
        <div className="flex items-start justify-between gap-3">
          <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-md">
            <FolderKanban className="size-4" aria-hidden="true" />
          </div>
          <Badge variant="outline" className="font-mono text-[11px]">
            {project.key}
          </Badge>
        </div>
        <CardTitle className="mt-2.5 line-clamp-1 text-sm font-semibold">
          <Link
            to={`/workspaces/${workspaceId}/projects/${project.id}`}
            className="hover:underline"
          >
            {project.name}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2 min-h-9 text-xs leading-relaxed">
          {project.description || 'No description provided.'}
        </CardDescription>
      </CardHeader>

      <CardContent className="px-4">
        <div className="flex items-center justify-between gap-2 border-t pt-3">
          <span className="text-muted-foreground truncate text-[11px] tabular-nums">
            Updated{' '}
            {formatDistanceToNow(new Date(project.updatedAt), {
              addSuffix: true,
            })}
          </span>
          <div className="flex items-center gap-1">
            <Button asChild variant="outline" size="sm" className="h-7 px-2.5 text-xs">
              <Link
                to={`/workspaces/${workspaceId}/projects/${project.id}/issues`}
              >
                <KanbanSquare className="size-3.5" />
                Board
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-xs">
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
