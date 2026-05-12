import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Lightbulb, 
  ArrowUp, 
  MessageSquare, 
  Eye, 
  Plus,
  TrendingUp,
  Clock,
  FileEdit
} from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'

export const dynamic = 'force-dynamic'

async function getDashboardData() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login?redirectTo=/dashboard')
  }

  // Get user's ideas with stats
  const { data: ideas } = await supabase
    .from('ideas')
    .select(`
      *,
      votes (id, vote_type),
      comments (id)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // Get user's profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Transform ideas with stats
  const ideasWithStats = ideas?.map(idea => {
    const votes = idea.votes || []
    const upvotes = votes.filter((v: { vote_type: string }) => v.vote_type === 'upvote').length
    const downvotes = votes.filter((v: { vote_type: string }) => v.vote_type === 'downvote').length
    return {
      ...idea,
      vote_count: upvotes - downvotes,
      comment_count: idea.comments?.length || 0,
    }
  }) || []

  // Calculate totals
  const totalIdeas = ideasWithStats.length
  const publishedIdeas = ideasWithStats.filter(i => i.status === 'published').length
  const draftIdeas = ideasWithStats.filter(i => i.status === 'draft').length
  const totalVotes = ideasWithStats.reduce((sum, i) => sum + i.vote_count, 0)
  const totalComments = ideasWithStats.reduce((sum, i) => sum + i.comment_count, 0)

  return {
    user,
    profile,
    ideas: ideasWithStats,
    stats: {
      totalIdeas,
      publishedIdeas,
      draftIdeas,
      totalVotes,
      totalComments,
    }
  }
}

export default async function DashboardPage() {
  const { profile, ideas, stats } = await getDashboardData()

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="mt-1 text-muted-foreground">
              Welcome back, {profile?.full_name || profile?.username || 'there'}!
            </p>
          </div>
          <Button asChild>
            <Link href="/ideas/new">
              <Plus className="mr-2 h-4 w-4" />
              New Idea
            </Link>
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Lightbulb className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Ideas</p>
                  <p className="text-2xl font-bold">{stats.totalIdeas}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                  <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Published</p>
                  <p className="text-2xl font-bold">{stats.publishedIdeas}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <ArrowUp className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Votes</p>
                  <p className="text-2xl font-bold">{stats.totalVotes}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                  <MessageSquare className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Comments</p>
                  <p className="text-2xl font-bold">{stats.totalComments}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Ideas List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Ideas</CardTitle>
            <CardDescription>Manage and track your startup ideas</CardDescription>
          </CardHeader>
          <CardContent>
            {ideas.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 rounded-full bg-muted p-4">
                  <Lightbulb className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold">No ideas yet</h3>
                <p className="mt-1 text-muted-foreground">
                  Start by submitting your first startup idea
                </p>
                <Button className="mt-4" asChild>
                  <Link href="/ideas/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Submit an Idea
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {ideas.map((idea) => (
                  <div
                    key={idea.id}
                    className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/ideas/${idea.id}`}
                          className="font-medium hover:text-primary transition-colors"
                        >
                          {idea.title}
                        </Link>
                        <Badge variant={idea.status === 'published' ? 'default' : 'outline'}>
                          {idea.status === 'published' ? 'Published' : 'Draft'}
                        </Badge>
                        {idea.category && (
                          <Badge variant="secondary">{idea.category}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDistanceToNow(new Date(idea.created_at), { addSuffix: true })}
                        </span>
                        <span className="flex items-center gap-1">
                          <ArrowUp className="h-3.5 w-3.5" />
                          {idea.vote_count} votes
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {idea.comment_count} comments
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/ideas/${idea.id}`}>
                          <Eye className="mr-1.5 h-4 w-4" />
                          View
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
