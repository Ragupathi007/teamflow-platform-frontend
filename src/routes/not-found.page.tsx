import { Link } from 'react-router-dom'
import { ArrowLeft, FileQuestion } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <main className="bg-background text-foreground flex min-h-svh items-center justify-center px-6">
      <div className="bg-card w-full max-w-md rounded-lg border p-8 text-center shadow-xs">
        <div className="bg-muted text-muted-foreground mx-auto mb-4 flex size-11 items-center justify-center rounded-full">
          <FileQuestion className="size-5" aria-hidden="true" />
        </div>
        <p className="text-primary font-mono text-xs font-semibold tracking-wider uppercase">
          404
        </p>
        <h1 className="mt-1.5 text-xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </p>
        <Button asChild size="sm" className="mt-6">
          <Link to="/">
            <ArrowLeft />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </main>
  )
}
