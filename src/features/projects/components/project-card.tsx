import { Link } from 'react-router-dom'
import { FolderKanban, CalendarDays } from 'lucide-react'
import { format } from 'date-fns'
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
    <Link
      to={`/workspaces/${workspaceId}/projects/${project.id}`}
      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="h-full transition-colors hover:bg-accent/40">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
              <FolderKanban className="size-5" aria-hidden="true" />
            </div>
            <span className="text-muted-foreground rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium">
              {project.key}
            </span>
          </div>
          <CardTitle className="mt-3 line-clamp-1 text-base">{project.name}</CardTitle>
          <CardDescription className="line-clamp-2 min-h-10">
            {project.description || 'No description provided.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground flex items-center gap-2 text-xs">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          <span>Created {format(new Date(project.createdAt), 'MMM d, yyyy')}</span>
        </CardContent>
      </Card>
    </Link>
  )
}
