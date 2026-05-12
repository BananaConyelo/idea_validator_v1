import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/header'
import { IdeasFeed } from './ideas-feed'

export const dynamic = 'force-dynamic'

async function getIdeas(searchParams: { category?: string; sort?: string; search?: string }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Build the query
  let query = supabase
    .from('ideas')
    .select(`
      *,
      profiles!ideas_user_id_fkey (id, username, full_name, avatar_url),
      votes (id, vote_type, user_id),
      comments (id)
    `)
    .eq('status', 'published')

  // Apply category filter
  if (searchParams.category && searchParams.category !== 'all') {
    query = query.eq('category', searchParams.category)
  }

  // Apply search filter
  if (searchParams.search) {
    query = query.or(`title.ilike.%${searchParams.search}%,problem_statement.ilike.%${searchParams.search}%`)
  }

  // Apply sorting
  const sort = searchParams.sort || 'newest'
  if (sort === 'newest') {
    query = query.order('created_at', { ascending: false })
  } else if (sort === 'oldest') {
    query = query.order('created_at', { ascending: true })
  }

  const { data: ideas, error } = await query

  if (error) {
    console.error('Error fetching ideas:', error)
    return []
  }

  // Transform the data
  const transformedIdeas = ideas?.map(idea => {
    const votes = idea.votes || []
    const upvotes = votes.filter((v: { vote_type: string }) => v.vote_type === 'upvote').length
    const downvotes = votes.filter((v: { vote_type: string }) => v.vote_type === 'downvote').length
    const userVote = user 
      ? votes.find((v: { user_id: string }) => v.user_id === user.id)?.vote_type || null
      : null

    return {
      ...idea,
      vote_count: upvotes - downvotes,
      comment_count: idea.comments?.length || 0,
      user_vote: userVote,
    }
  }) || []

  // Sort by votes if needed (after transformation)
  if (sort === 'top') {
    transformedIdeas.sort((a, b) => b.vote_count - a.vote_count)
  }

  return transformedIdeas
}

export default async function IdeasPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string; search?: string }>
}) {
  const params = await searchParams
  const ideas = await getIdeas(params)

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Browse Ideas</h1>
          <p className="mt-2 text-muted-foreground">
            Discover innovative startup ideas and share your feedback
          </p>
        </div>
        <IdeasFeed initialIdeas={ideas} initialParams={params} />
      </main>
    </div>
  )
}
