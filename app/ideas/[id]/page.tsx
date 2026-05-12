import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/header'
import { IdeaDetail } from './idea-detail'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

async function getIdea(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: idea, error } = await supabase
    .from('ideas')
    .select(`
      *,
      profiles!ideas_user_id_fkey (id, username, full_name, avatar_url, bio),
      votes (id, vote_type, user_id),
      comments (
        id,
        content,
        parent_id,
        created_at,
        updated_at,
        user_id,
        profiles!comments_user_id_fkey (id, username, full_name, avatar_url)
      ),
      ai_evaluations (*)
    `)
    .eq('id', id)
    .single()

  if (error || !idea) {
    return null
  }

  // Check if user can view this idea
  if (idea.status !== 'published' && idea.user_id !== user?.id) {
    return null
  }

  const votes = idea.votes || []
  const upvotes = votes.filter((v: { vote_type: string }) => v.vote_type === 'upvote').length
  const downvotes = votes.filter((v: { vote_type: string }) => v.vote_type === 'downvote').length
  const userVote = user 
    ? votes.find((v: { user_id: string }) => v.user_id === user.id)?.vote_type || null
    : null

  // Organize comments into tree structure
  const comments = idea.comments || []
  const rootComments = comments
    .filter((c: { parent_id: string | null }) => !c.parent_id)
    .map((comment: { id: string; parent_id: string | null }) => ({
      ...comment,
      replies: comments.filter((c: { parent_id: string | null }) => c.parent_id === comment.id)
    }))
    .sort((a: { created_at: string }, b: { created_at: string }) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )

  return {
    ...idea,
    vote_count: upvotes - downvotes,
    comment_count: comments.length,
    user_vote: userVote,
    comments: rootComments,
    ai_evaluation: idea.ai_evaluations?.[0] || null,
    is_owner: user?.id === idea.user_id,
    current_user_id: user?.id || null,
  }
}

export default async function IdeaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const idea = await getIdea(id)

  if (!idea) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <IdeaDetail idea={idea} />
      </main>
    </div>
  )
}
