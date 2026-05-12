'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { IdeaCard } from '@/components/idea-card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CATEGORIES, type IdeaWithProfile } from '@/lib/types/database'
import { Search, Loader2 } from 'lucide-react'

interface IdeasFeedProps {
  initialIdeas: IdeaWithProfile[]
  initialParams: {
    category?: string
    sort?: string
    search?: string
  }
}

export function IdeasFeed({ initialIdeas, initialParams }: IdeasFeedProps) {
  const [ideas, setIdeas] = useState(initialIdeas)
  const [search, setSearch] = useState(initialParams.search || '')
  const [votingId, setVotingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  const updateParams = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    startTransition(() => {
      router.push(`/ideas?${params.toString()}`)
    })
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateParams('search', search)
  }

  const handleVote = async (ideaId: string, voteType: 'upvote' | 'downvote') => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      router.push('/auth/login?redirectTo=/ideas')
      return
    }

    setVotingId(ideaId)

    try {
      const idea = ideas.find(i => i.id === ideaId)
      const currentVote = idea?.user_vote

      if (currentVote === voteType) {
        // Remove vote
        await supabase
          .from('votes')
          .delete()
          .eq('idea_id', ideaId)
          .eq('user_id', user.id)

        setIdeas(prev => prev.map(i => {
          if (i.id === ideaId) {
            return {
              ...i,
              vote_count: i.vote_count + (voteType === 'upvote' ? -1 : 1),
              user_vote: null
            }
          }
          return i
        }))
      } else {
        // Upsert vote
        await supabase
          .from('votes')
          .upsert({
            idea_id: ideaId,
            user_id: user.id,
            vote_type: voteType
          }, {
            onConflict: 'idea_id,user_id'
          })

        setIdeas(prev => prev.map(i => {
          if (i.id === ideaId) {
            let voteDiff = voteType === 'upvote' ? 1 : -1
            if (currentVote === 'upvote') voteDiff -= 1
            if (currentVote === 'downvote') voteDiff += 1
            return {
              ...i,
              vote_count: i.vote_count + voteDiff,
              user_vote: voteType
            }
          }
          return i
        }))
      }
    } catch (error) {
      console.error('Error voting:', error)
    } finally {
      setVotingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search ideas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </form>
        <div className="flex gap-2">
          <Select
            value={initialParams.category || 'all'}
            onValueChange={(value) => updateParams('category', value)}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={initialParams.sort || 'newest'}
            onValueChange={(value) => updateParams('sort', value)}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="top">Top Voted</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Loading State */}
      {isPending && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}

      {/* Ideas Grid */}
      {!isPending && ideas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 rounded-full bg-muted p-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No ideas found</h3>
          <p className="mt-1 text-muted-foreground">
            Try adjusting your filters or be the first to submit an idea!
          </p>
          <Button className="mt-4" asChild>
            <a href="/ideas/new">Submit an Idea</a>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ideas.map((idea) => (
            <IdeaCard
              key={idea.id}
              idea={idea}
              onVote={handleVote}
              isVoting={votingId === idea.id}
            />
          ))}
        </div>
      )}
    </div>
  )
}
