export interface Profile {
  id: string
  username: string | null
  full_name: string | null
  bio: string | null
  interests: string[] | null
  skills: string[] | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Idea {
  id: string
  user_id: string
  title: string
  problem_statement: string
  proposed_solution: string
  target_audience: string | null
  category: string | null
  tags: string[] | null
  status: 'draft' | 'published' | 'archived'
  created_at: string
  updated_at: string
}

export interface IdeaWithProfile extends Idea {
  profiles: Profile
  vote_count: number
  comment_count: number
  user_vote: 'upvote' | 'downvote' | null
}

export interface Vote {
  id: string
  idea_id: string
  user_id: string
  vote_type: 'upvote' | 'downvote'
  created_at: string
}

export interface Comment {
  id: string
  idea_id: string
  user_id: string
  content: string
  parent_id: string | null
  created_at: string
  updated_at: string
}

export interface CommentWithProfile extends Comment {
  profiles: Profile
  replies?: CommentWithProfile[]
}

export interface AIEvaluation {
  id: string
  idea_id: string
  strengths: string[] | null
  weaknesses: string[] | null
  opportunities: string[] | null
  threats: string[] | null
  market_potential_score: number | null
  market_potential_reasoning: string | null
  improvement_tips: string[] | null
  overall_summary: string | null
  created_at: string
}

export const CATEGORIES = [
  'SaaS',
  'E-commerce',
  'FinTech',
  'HealthTech',
  'EdTech',
  'AI/ML',
  'Social',
  'Marketplace',
  'Developer Tools',
  'Consumer',
  'Enterprise',
  'Other'
] as const

export type Category = typeof CATEGORIES[number]
