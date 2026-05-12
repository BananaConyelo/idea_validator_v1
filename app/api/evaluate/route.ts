import { createClient } from '@/lib/supabase/server'
import { generateText, Output } from 'ai'
import { z } from 'zod'

const evaluationSchema = z.object({
  strengths: z.array(z.string()).describe('List of 3-5 key strengths of the idea'),
  weaknesses: z.array(z.string()).describe('List of 3-5 potential weaknesses or challenges'),
  opportunities: z.array(z.string()).describe('List of 3-5 market opportunities'),
  threats: z.array(z.string()).describe('List of 3-5 potential threats or risks'),
  market_potential_score: z.number().min(1).max(10).describe('Score from 1-10 rating the market potential'),
  market_potential_reasoning: z.string().describe('Brief explanation of the market potential score'),
  improvement_tips: z.array(z.string()).describe('List of 3-5 actionable tips to improve the idea'),
  overall_summary: z.string().describe('A 2-3 sentence summary of the overall assessment'),
})

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { ideaId } = await request.json()

    if (!ideaId) {
      return Response.json({ error: 'Idea ID is required' }, { status: 400 })
    }

    // Get the idea
    const { data: idea, error: ideaError } = await supabase
      .from('ideas')
      .select('*')
      .eq('id', ideaId)
      .single()

    if (ideaError || !idea) {
      return Response.json({ error: 'Idea not found' }, { status: 404 })
    }

    // Check if user owns the idea
    if (idea.user_id !== user.id) {
      return Response.json({ error: 'You can only evaluate your own ideas' }, { status: 403 })
    }

    // Check if evaluation already exists
    const { data: existingEval } = await supabase
      .from('ai_evaluations')
      .select('*')
      .eq('idea_id', ideaId)
      .single()

    if (existingEval) {
      return Response.json({ evaluation: existingEval })
    }

    // Generate AI evaluation
    const prompt = `You are a startup advisor and venture capital analyst. Analyze the following startup idea and provide a comprehensive SWOT analysis.

STARTUP IDEA:
Title: ${idea.title}

Problem Statement: ${idea.problem_statement}

Proposed Solution: ${idea.proposed_solution}

${idea.target_audience ? `Target Audience: ${idea.target_audience}` : ''}
${idea.category ? `Category: ${idea.category}` : ''}

Provide a thorough analysis considering:
- Market viability and potential
- Competition and differentiation
- Technical feasibility
- Business model potential
- Scalability
- Team requirements

Be constructive but honest. Provide actionable feedback.`

    const { experimental_output: evaluation } = await generateText({
      model: 'openai/gpt-4o-mini',
      prompt,
      experimental_output: Output.object({
        schema: evaluationSchema,
      }),
    })

    // Store the evaluation
    const { data: savedEvaluation, error: saveError } = await supabase
      .from('ai_evaluations')
      .insert({
        idea_id: ideaId,
        strengths: evaluation.strengths,
        weaknesses: evaluation.weaknesses,
        opportunities: evaluation.opportunities,
        threats: evaluation.threats,
        market_potential_score: evaluation.market_potential_score,
        market_potential_reasoning: evaluation.market_potential_reasoning,
        improvement_tips: evaluation.improvement_tips,
        overall_summary: evaluation.overall_summary,
      })
      .select()
      .single()

    if (saveError) {
      console.error('Error saving evaluation:', saveError)
      return Response.json({ error: 'Failed to save evaluation' }, { status: 500 })
    }

    return Response.json({ evaluation: savedEvaluation })
  } catch (error) {
    console.error('Error generating evaluation:', error)
    return Response.json(
      { error: 'Failed to generate evaluation' },
      { status: 500 }
    )
  }
}
