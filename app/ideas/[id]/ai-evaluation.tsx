'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  Lightbulb,
  Loader2,
  CheckCircle2,
} from 'lucide-react'
import type { AIEvaluation } from '@/lib/types/database'

interface AIEvaluationCardProps {
  ideaId: string
  evaluation: AIEvaluation | null
  isOwner: boolean
}

export function AIEvaluationCard({ ideaId, evaluation, isOwner }: AIEvaluationCardProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiEvaluation, setAiEvaluation] = useState<AIEvaluation | null>(evaluation)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleGenerateEvaluation = async () => {
    setIsGenerating(true)
    setError(null)

    try {
      const response = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ideaId }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to generate evaluation')
      }

      const data = await response.json()
      setAiEvaluation(data.evaluation)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsGenerating(false)
    }
  }

  if (!aiEvaluation && !isOwner) {
    return null
  }

  if (!aiEvaluation) {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5 text-primary" />
            AI-Powered Analysis
          </CardTitle>
          <CardDescription>
            Get an AI-powered SWOT analysis, market potential score, and improvement suggestions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <p className="mb-4 text-sm text-destructive">{error}</p>
          )}
          <Button onClick={handleGenerateEvaluation} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate AI Analysis
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Sparkles className="h-5 w-5 text-primary" />
          AI-Powered Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Market Potential Score */}
        {aiEvaluation.market_potential_score && (
          <div className="rounded-lg bg-primary/5 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium">Market Potential</span>
              <Badge variant={aiEvaluation.market_potential_score >= 7 ? 'default' : aiEvaluation.market_potential_score >= 4 ? 'secondary' : 'outline'}>
                {aiEvaluation.market_potential_score}/10
              </Badge>
            </div>
            <Progress value={aiEvaluation.market_potential_score * 10} className="h-2" />
            {aiEvaluation.market_potential_reasoning && (
              <p className="mt-2 text-sm text-muted-foreground">
                {aiEvaluation.market_potential_reasoning}
              </p>
            )}
          </div>
        )}

        {/* Overall Summary */}
        {aiEvaluation.overall_summary && (
          <div>
            <h4 className="mb-2 font-medium">Summary</h4>
            <p className="text-sm text-muted-foreground">{aiEvaluation.overall_summary}</p>
          </div>
        )}

        {/* SWOT Analysis */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Strengths */}
          {aiEvaluation.strengths && aiEvaluation.strengths.length > 0 && (
            <div className="rounded-lg border bg-green-50/50 p-4 dark:bg-green-950/20">
              <h4 className="mb-3 flex items-center gap-2 font-medium text-green-700 dark:text-green-400">
                <TrendingUp className="h-4 w-4" />
                Strengths
              </h4>
              <ul className="space-y-2">
                {aiEvaluation.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Weaknesses */}
          {aiEvaluation.weaknesses && aiEvaluation.weaknesses.length > 0 && (
            <div className="rounded-lg border bg-red-50/50 p-4 dark:bg-red-950/20">
              <h4 className="mb-3 flex items-center gap-2 font-medium text-red-700 dark:text-red-400">
                <TrendingDown className="h-4 w-4" />
                Weaknesses
              </h4>
              <ul className="space-y-2">
                {aiEvaluation.weaknesses.map((weakness, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                    <span>{weakness}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Opportunities */}
          {aiEvaluation.opportunities && aiEvaluation.opportunities.length > 0 && (
            <div className="rounded-lg border bg-blue-50/50 p-4 dark:bg-blue-950/20">
              <h4 className="mb-3 flex items-center gap-2 font-medium text-blue-700 dark:text-blue-400">
                <Target className="h-4 w-4" />
                Opportunities
              </h4>
              <ul className="space-y-2">
                {aiEvaluation.opportunities.map((opportunity, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span>{opportunity}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Threats */}
          {aiEvaluation.threats && aiEvaluation.threats.length > 0 && (
            <div className="rounded-lg border bg-amber-50/50 p-4 dark:bg-amber-950/20">
              <h4 className="mb-3 flex items-center gap-2 font-medium text-amber-700 dark:text-amber-400">
                <AlertTriangle className="h-4 w-4" />
                Threats
              </h4>
              <ul className="space-y-2">
                {aiEvaluation.threats.map((threat, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>{threat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Improvement Tips */}
        {aiEvaluation.improvement_tips && aiEvaluation.improvement_tips.length > 0 && (
          <div className="rounded-lg border bg-primary/5 p-4">
            <h4 className="mb-3 flex items-center gap-2 font-medium">
              <Lightbulb className="h-4 w-4 text-primary" />
              Improvement Tips
            </h4>
            <ul className="space-y-2">
              {aiEvaluation.improvement_tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                    {index + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
