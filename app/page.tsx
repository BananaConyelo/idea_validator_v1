import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Header } from '@/components/header'
import { 
  Lightbulb, 
  MessageSquare, 
  TrendingUp, 
  Users, 
  Sparkles,
  ArrowRight,
  CheckCircle2
} from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="container relative mx-auto px-4 py-24 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background px-4 py-1.5 text-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">AI-Powered Startup Validation</span>
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-balance md:text-5xl lg:text-6xl">
              Validate Your Startup Ideas with{' '}
              <span className="text-primary">Community Feedback</span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground text-balance md:text-xl">
              Submit your startup ideas, get honest feedback from entrepreneurs and investors, 
              and receive AI-powered SWOT analysis to refine your vision.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/auth/sign-up">
                  Start Validating
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/ideas">Browse Ideas</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold">How It Works</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              A simple three-step process to validate your startup idea and gain valuable insights
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            <Card className="border-0 bg-background shadow-sm">
              <CardContent className="pt-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Lightbulb className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Submit Your Idea</h3>
                <p className="text-muted-foreground">
                  Describe your problem, solution, and target audience. Add tags and categories for better visibility.
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 bg-background shadow-sm">
              <CardContent className="pt-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <MessageSquare className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Get Feedback</h3>
                <p className="text-muted-foreground">
                  Receive comments, votes, and constructive criticism from a community of entrepreneurs and investors.
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 bg-background shadow-sm">
              <CardContent className="pt-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">AI Analysis</h3>
                <p className="text-muted-foreground">
                  Get comprehensive SWOT analysis, market potential scoring, and actionable improvement tips.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="mb-6 text-3xl font-bold">
                Everything You Need to Validate Your Ideas
              </h2>
              <div className="space-y-4">
                {[
                  'Anonymous feedback from real entrepreneurs',
                  'AI-powered SWOT analysis and market insights',
                  'Track votes and engagement over time',
                  'Iterate based on community suggestions',
                  'Connect with potential co-founders and investors',
                  'Leaderboard to discover trending ideas'
                ].map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="bg-primary/5">
                <CardContent className="pt-6">
                  <Users className="mb-3 h-8 w-8 text-primary" />
                  <div className="text-3xl font-bold">1,000+</div>
                  <div className="text-muted-foreground">Active Members</div>
                </CardContent>
              </Card>
              <Card className="bg-primary/5">
                <CardContent className="pt-6">
                  <Lightbulb className="mb-3 h-8 w-8 text-primary" />
                  <div className="text-3xl font-bold">500+</div>
                  <div className="text-muted-foreground">Ideas Validated</div>
                </CardContent>
              </Card>
              <Card className="bg-primary/5">
                <CardContent className="pt-6">
                  <MessageSquare className="mb-3 h-8 w-8 text-primary" />
                  <div className="text-3xl font-bold">5,000+</div>
                  <div className="text-muted-foreground">Feedback Given</div>
                </CardContent>
              </Card>
              <Card className="bg-primary/5">
                <CardContent className="pt-6">
                  <Sparkles className="mb-3 h-8 w-8 text-primary" />
                  <div className="text-3xl font-bold">100%</div>
                  <div className="text-muted-foreground">Free to Use</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t bg-muted/30 py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold">Ready to Validate Your Idea?</h2>
          <p className="mx-auto mb-8 max-w-xl text-muted-foreground">
            Join thousands of entrepreneurs who are building better startups with community validation.
          </p>
          <Button size="lg" asChild>
            <Link href="/auth/sign-up">
              Get Started Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Lightbulb className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">IdeaValidator</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built for entrepreneurs, by entrepreneurs.
          </p>
        </div>
      </footer>
    </div>
  )
}
