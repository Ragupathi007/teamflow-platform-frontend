import { format } from 'date-fns'
import { UserAvatar } from '@/components/common/user-avatar'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Issue } from '../../issues.types'
import type { ProjectMember } from '../../project-members.types'
import {
  IssuePriorityBadge,
  IssueStatusBadge,
  IssueTypeBadge,
} from './issue-badges'

interface IssuesTableProps {
  issues: Issue[]
  projectKey: string
  members: ProjectMember[]
  onSelectIssue: (issueId: string) => void
}

export function IssuesTable({
  issues,
  projectKey,
  members,
  onSelectIssue,
}: IssuesTableProps) {
  const memberName = (id: string | null) => {
    if (!id) return null
    return members.find((m) => m.userId === id)?.name ?? 'Unknown user'
  }

  return (
    <Card className="overflow-hidden py-0">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-28 px-4">Key</TableHead>
            <TableHead className="min-w-[240px] px-4">Summary</TableHead>
            <TableHead className="px-4">Type</TableHead>
            <TableHead className="px-4">Status</TableHead>
            <TableHead className="px-4">Priority</TableHead>
            <TableHead className="px-4">Assignee</TableHead>
            <TableHead className="hidden px-4 lg:table-cell">Reporter</TableHead>
            <TableHead className="hidden px-4 xl:table-cell">Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {issues.map((issue) => {
            const assignee = memberName(issue.assigneeId)
            const reporter = memberName(issue.reporterId)
            return (
              <TableRow
                key={issue.id}
                tabIndex={0}
                className="cursor-pointer"
                onClick={() => onSelectIssue(issue.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectIssue(issue.id)
                  }
                }}
              >
                <TableCell className="text-muted-foreground px-4 py-3 font-mono text-xs">
                  {projectKey}-{issue.issueNumber}
                </TableCell>
                <TableCell className="max-w-[360px] truncate px-4 py-3 font-medium">
                  {issue.title}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <IssueTypeBadge type={issue.type} />
                </TableCell>
                <TableCell className="px-4 py-3">
                  <IssueStatusBadge status={issue.status} />
                </TableCell>
                <TableCell className="px-4 py-3">
                  <IssuePriorityBadge priority={issue.priority} />
                </TableCell>
                <TableCell className="px-4 py-3">
                  {assignee ? (
                    <div className="flex items-center gap-2">
                      <UserAvatar name={assignee} size="xs" />
                      <span className="truncate text-xs">{assignee}</span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground text-xs">
                      Unassigned
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground hidden px-4 py-3 text-xs lg:table-cell">
                  {reporter ?? 'Unknown'}
                </TableCell>
                <TableCell className="text-muted-foreground hidden px-4 py-3 text-xs tabular-nums xl:table-cell">
                  {format(new Date(issue.createdAt), 'MMM d, yyyy')}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}
