import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <main className="bg-background text-foreground flex min-h-svh items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="text-primary text-sm font-semibold">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
        <p className="text-muted-foreground mt-2 text-sm leading-6">The page you’re looking for doesn’t exist or may have been moved.</p>
        <Button asChild className="mt-6"><Link to="/"><ArrowLeft className="size-4" />Back to home</Link></Button>
      </div>
    </main>
  )
}
