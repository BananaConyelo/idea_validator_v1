'use client'

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ArrowUp, ArrowDown, MessageSquare } from 'lucide-react'
import Link from 'next/link'
import type { IdeaWithProfile } from '@/lib/types/database'
import { formatDistanceToNow } from 'date-fns'

interface IdeaCardProps {
  idea: IdeaWithProfile
  onVote?: (ideaId: string, voteType: 'upvote' | 'downvote') => void
  isVoting?: boolean
}

export function IdeaCard({ idea, onVote, isVoting }: IdeaCardProps) {
  const getInitials = (username: string | null, email?: string) => {
    if (username) return username.slice(0, 2).toUpperCase()
    if (email) return email.slice(0, 2).toUpperCase()
    return '??'
  }

  return (
    <Card className="group transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-1">
            <Link 
              href={`/ideas/${idea.id}`}
              className="text-lg font-semibold leading-tight hover:text-primary transition-colors line-clamp-2"
            >
              {idea.title}
            </Link>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Avatar className="h-5 w-5">
                <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                  {getInitials(idea.profiles?.username)}
                </AvatarFallback>
              </Avatar>
              <span>{idea.profiles?.username || 'Anonymous'}</span>
              <span>·</span>
              <span>{formatDistanceToNow(new Date(idea.created_at), { addSuffix: true })}</span>
            </div>
          </div>
          {idea.category && (
            <Badge variant="secondary" className="shrink-0">
              {idea.category}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <p className="text-muted-foreground line-clamp-3">{idea.problem_statement}</p>
        {idea.tags && idea.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {idea.tags.slice(0, 4).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
            {idea.tags.length > 4 && (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                +{idea.tags.length - 4}
              </Badge>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-0">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className={`h-8 px-2 ${idea.user_vote === 'upvote' ? 'text-primary bg-primary/10' : ''}`}
              onClick={() => onVote?.(idea.id, 'upvote')}
              disabled={isVoting}
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
            <span className={`min-w-[2rem] text-center text-sm font-medium ${
              idea.vote_count > 0 ? 'text-primary' : idea.vote_count < 0 ? 'text-destructive' : ''
            }`}>
              {idea.vote_count}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className={`h-8 px-2 ${idea.user_vote === 'downvote' ? 'text-destructive bg-destructive/10' : ''}`}
              onClick={() => onVote?.(idea.id, 'downvote')}
              disabled={isVoting}
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
          </div>
          <Button variant="ghost" size="sm" asChild className="h-8 gap-1.5 text-muted-foreground">
            <Link href={`/ideas/${idea.id}`}>
              <MessageSquare className="h-4 w-4" />
              {idea.comment_count}
            </Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
