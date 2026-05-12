'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import {
  ArrowUp,
  ArrowDown,
  MessageSquare,
  Calendar,
  Target,
  Sparkles,
  User,
  Loader2,
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import type { CommentWithProfile, AIEvaluation } from '@/lib/types/database'
import { AIEvaluationCard } from './ai-evaluation'

interface IdeaDetailProps {
  idea: {
    id: string
    title: string
    problem_statement: string
    proposed_solution: string
    target_audience: string | null
    category: string | null
    tags: string[] | null
    status: string
    created_at: string
    vote_count: number
    comment_count: number
    user_vote: 'upvote' | 'downvote' | null
    profiles: {
      id: string
      username: string | null
      full_name: string | null
      avatar_url: string | null
      bio: string | null
    }
    comments: CommentWithProfile[]
    ai_evaluation: AIEvaluation | null
    is_owner: boolean
    current_user_id: string | null
  }
}

export function IdeaDetail({ idea: initialIdea }: IdeaDetailProps) {
  const [idea, setIdea] = useState(initialIdea)
  const [comments, setComments] = useState(initialIdea.comments)
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isVoting, setIsVoting] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    if (!idea.current_user_id) {
      router.push(`/auth/login?redirectTo=/ideas/${idea.id}`)
      return
    }

    setIsVoting(true)

    try {
      if (idea.user_vote === voteType) {
        await supabase
          .from('votes')
          .delete()
          .eq('idea_id', idea.id)
          .eq('user_id', idea.current_user_id)

        setIdea(prev => ({
          ...prev,
          vote_count: prev.vote_count + (voteType === 'upvote' ? -1 : 1),
          user_vote: null
        }))
      } else {
        await supabase
          .from('votes')
          .upsert({
            idea_id: idea.id,
            user_id: idea.current_user_id,
            vote_type: voteType
          }, {
            onConflict: 'idea_id,user_id'
          })

        let voteDiff = voteType === 'upvote' ? 1 : -1
        if (idea.user_vote === 'upvote') voteDiff -= 1
        if (idea.user_vote === 'downvote') voteDiff += 1

        setIdea(prev => ({
          ...prev,
          vote_count: prev.vote_count + voteDiff,
          user_vote: voteType
        }))
      }
    } catch (error) {
      console.error('Error voting:', error)
    } finally {
      setIsVoting(false)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !idea.current_user_id) {
      if (!idea.current_user_id) {
        router.push(`/auth/login?redirectTo=/ideas/${idea.id}`)
      }
      return
    }

    setIsSubmitting(true)

    try {
      const { data, error } = await supabase
        .from('comments')
        .insert({
          idea_id: idea.id,
          user_id: idea.current_user_id,
          content: newComment.trim(),
        })
        .select(`
          *,
          profiles!comments_user_id_fkey (id, username, full_name, avatar_url)
        `)
        .single()

      if (error) throw error

      setComments(prev => [{ ...data, replies: [] }, ...prev])
      setNewComment('')
    } catch (error) {
      console.error('Error submitting comment:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitReply = async (parentId: string) => {
    if (!replyContent.trim() || !idea.current_user_id) return

    setIsSubmitting(true)

    try {
      const { data, error } = await supabase
        .from('comments')
        .insert({
          idea_id: idea.id,
          user_id: idea.current_user_id,
          content: replyContent.trim(),
          parent_id: parentId,
        })
        .select(`
          *,
          profiles!comments_user_id_fkey (id, username, full_name, avatar_url)
        `)
        .single()

      if (error) throw error

      setComments(prev => prev.map(comment => {
        if (comment.id === parentId) {
          return {
            ...comment,
            replies: [...(comment.replies || []), data]
          }
        }
        return comment
      }))
      setReplyContent('')
      setReplyingTo(null)
    } catch (error) {
      console.error('Error submitting reply:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getInitials = (username: string | null) => {
    return username ? username.slice(0, 2).toUpperCase() : '??'
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Main Content */}
      <div className="space-y-6 lg:col-span-2">
        {/* Idea Header */}
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {idea.category && (
              <Badge>{idea.category}</Badge>
            )}
            {idea.status === 'draft' && (
              <Badge variant="outline">Draft</Badge>
            )}
          </div>
          <h1 className="text-3xl font-bold text-balance">{idea.title}</h1>
          <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                  {getInitials(idea.profiles?.username)}
                </AvatarFallback>
              </Avatar>
              <span>{idea.profiles?.username || 'Anonymous'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {format(new Date(idea.created_at), 'MMM d, yyyy')}
            </div>
          </div>
        </div>

        {/* Problem & Solution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">The Problem</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-muted-foreground">{idea.problem_statement}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Proposed Solution</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-muted-foreground">{idea.proposed_solution}</p>
          </CardContent>
        </Card>

        {idea.target_audience && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Target className="h-5 w-5" />
                Target Audience
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{idea.target_audience}</p>
            </CardContent>
          </Card>
        )}

        {idea.tags && idea.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {idea.tags.map((tag, index) => (
              <Badge key={index} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* AI Evaluation */}
        <AIEvaluationCard
          ideaId={idea.id}
          evaluation={idea.ai_evaluation}
          isOwner={idea.is_owner}
        />

        {/* Comments Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageSquare className="h-5 w-5" />
              Comments ({comments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* New Comment Form */}
            <form onSubmit={handleSubmitComment} className="space-y-3">
              <Textarea
                placeholder={idea.current_user_id ? "Share your feedback..." : "Sign in to comment"}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                disabled={!idea.current_user_id}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={!newComment.trim() || isSubmitting || !idea.current_user_id}
                >
                  {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Post Comment
                </Button>
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="py-8 text-center text-muted-foreground">
                  No comments yet. Be the first to share your thoughts!
                </p>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="space-y-3">
                    <div className="rounded-lg border bg-muted/30 p-4">
                      <div className="mb-2 flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs bg-primary/10 text-primary">
                            {getInitials(comment.profiles?.username)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">
                          {comment.profiles?.username || 'Anonymous'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
                      {idea.current_user_id && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2 h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                        >
                          Reply
                        </Button>
                      )}
                    </div>

                    {/* Reply Form */}
                    {replyingTo === comment.id && (
                      <div className="ml-8 space-y-2">
                        <Textarea
                          placeholder="Write a reply..."
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleSubmitReply(comment.id)}
                            disabled={!replyContent.trim() || isSubmitting}
                          >
                            {isSubmitting ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : null}
                            Reply
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setReplyingTo(null)
                              setReplyContent('')
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Replies */}
                    {comment.replies && comment.replies.length > 0 && (
                      <div className="ml-8 space-y-3">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="rounded-lg border bg-background p-3">
                            <div className="mb-2 flex items-center gap-2">
                              <Avatar className="h-5 w-5">
                                <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                                  {getInitials(reply.profiles?.username)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium text-sm">
                                {reply.profiles?.username || 'Anonymous'}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                              </span>
                            </div>
                            <p className="text-sm whitespace-pre-wrap">{reply.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Voting Card */}
        <Card className="sticky top-24">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-2">
                <Button
                  variant={idea.user_vote === 'upvote' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => handleVote('upvote')}
                  disabled={isVoting}
                >
                  <ArrowUp className="h-5 w-5" />
                </Button>
                <span className={`text-2xl font-bold min-w-[3rem] text-center ${
                  idea.vote_count > 0 ? 'text-primary' : idea.vote_count < 0 ? 'text-destructive' : ''
                }`}>
                  {idea.vote_count}
                </span>
                <Button
                  variant={idea.user_vote === 'downvote' ? 'destructive' : 'outline'}
                  size="icon"
                  onClick={() => handleVote('downvote')}
                  disabled={isVoting}
                >
                  <ArrowDown className="h-5 w-5" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                {idea.vote_count === 1 ? '1 vote' : `${idea.vote_count} votes`}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Author Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5" />
              About the Author
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-primary/10 text-primary">
                  {getInitials(idea.profiles?.username)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{idea.profiles?.full_name || idea.profiles?.username || 'Anonymous'}</p>
                <p className="text-sm text-muted-foreground">@{idea.profiles?.username || 'anonymous'}</p>
              </div>
            </div>
            {idea.profiles?.bio && (
              <p className="mt-3 text-sm text-muted-foreground">{idea.profiles.bio}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
