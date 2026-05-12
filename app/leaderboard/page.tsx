import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { 
  Trophy, 
  Medal,
  ArrowUp,
  MessageSquare,
  TrendingUp,
} from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

async function getLeaderboardData() {
  const supabase = await createClient()

  // Get all published ideas with their votes and comments
  const { data: ideas } = await supabase
    .from('ideas')
    .select(`
      *,
      profiles!ideas_user_id_fkey (id, username, full_name, avatar_url),
      votes (id, vote_type),
      comments (id)
    `)
    .eq('status', 'published')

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

  // Sort by votes
  const topIdeas = [...ideasWithStats]
    .sort((a, b) => b.vote_count - a.vote_count)
    .slice(0, 10)

  // Get trending ideas (most comments in recent period)
  const trendingIdeas = [...ideasWithStats]
    .sort((a, b) => b.comment_count - a.comment_count)
    .slice(0, 5)

  // Aggregate by user for top contributors
  const userStats = new Map<string, {
    profile: typeof ideasWithStats[0]['profiles'],
    totalIdeas: number,
    totalVotes: number,
    totalComments: number,
  }>()

  ideasWithStats.forEach(idea => {
    const userId = idea.user_id
    const existing = userStats.get(userId)
    if (existing) {
      existing.totalIdeas += 1
      existing.totalVotes += idea.vote_count
      existing.totalComments += idea.comment_count
    } else {
      userStats.set(userId, {
        profile: idea.profiles,
        totalIdeas: 1,
        totalVotes: idea.vote_count,
        totalComments: idea.comment_count,
      })
    }
  })

  const topContributors = Array.from(userStats.values())
    .sort((a, b) => b.totalVotes - a.totalVotes)
    .slice(0, 5)

  return {
    topIdeas,
    trendingIdeas,
    topContributors,
  }
}

export default async function LeaderboardPage() {
  const { topIdeas, trendingIdeas, topContributors } = await getLeaderboardData()

  const getInitials = (username: string | null) => {
    return username ? username.slice(0, 2).toUpperCase() : '??'
  }

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-5 w-5 text-yellow-500" />
    if (index === 1) return <Medal className="h-5 w-5 text-gray-400" />
    if (index === 2) return <Medal className="h-5 w-5 text-amber-600" />
    return <span className="flex h-5 w-5 items-center justify-center text-sm font-medium text-muted-foreground">{index + 1}</span>
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Leaderboard</h1>
          <p className="mt-2 text-muted-foreground">
            Discover the top-rated startup ideas and most active contributors
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Top Ideas */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Top Ideas
                </CardTitle>
                <CardDescription>
                  Ideas with the most community votes
                </CardDescription>
              </CardHeader>
              <CardContent>
                {topIdeas.length === 0 ? (
                  <p className="py-8 text-center text-muted-foreground">
                    No ideas yet. Be the first to submit!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {topIdeas.map((idea, index) => (
                      <div
                        key={idea.id}
                        className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                          {getRankIcon(index)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/ideas/${idea.id}`}
                            className="font-medium hover:text-primary transition-colors line-clamp-1"
                          >
                            {idea.title}
                          </Link>
                          <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Avatar className="h-4 w-4">
                                <AvatarFallback className="text-[8px]">
                                  {getInitials(idea.profiles?.username)}
                                </AvatarFallback>
                              </Avatar>
                              {idea.profiles?.username || 'Anonymous'}
                            </span>
                            {idea.category && (
                              <Badge variant="secondary" className="text-xs">
                                {idea.category}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <div className="flex items-center gap-1 text-sm">
                            <ArrowUp className="h-4 w-4 text-primary" />
                            <span className="font-medium">{idea.vote_count}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <MessageSquare className="h-4 w-4" />
                            <span>{idea.comment_count}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Top Contributors */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Medal className="h-5 w-5 text-primary" />
                  Top Contributors
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topContributors.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    No contributors yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {topContributors.map((contributor, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center text-sm font-medium text-muted-foreground">
                          {index + 1}
                        </span>
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {getInitials(contributor.profile?.username)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">
                            {contributor.profile?.username || 'Anonymous'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {contributor.totalIdeas} ideas · {contributor.totalVotes} votes
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Trending Ideas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Most Discussed
                </CardTitle>
              </CardHeader>
              <CardContent>
                {trendingIdeas.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    No discussions yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {trendingIdeas.map((idea) => (
                      <Link
                        key={idea.id}
                        href={`/ideas/${idea.id}`}
                        className="block rounded-lg p-2 transition-colors hover:bg-muted/50"
                      >
                        <p className="font-medium text-sm line-clamp-1">{idea.title}</p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <MessageSquare className="h-3 w-3" />
                          {idea.comment_count} comments
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
