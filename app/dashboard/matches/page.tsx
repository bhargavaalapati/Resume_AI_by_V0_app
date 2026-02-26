'use client'

import React, { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import DashboardLayout from '@/components/DashboardLayout'
import { JobMatchCard } from '@/components/JobMatchCard'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

interface JobMatch {
  id: string;
  title: string;
  company: string;
  location?: string;
  job_type?: string;
  description: string;
  salary_range?: string;
  match_score: number;
  matching_skills: string[];
  missing_skills: string[];
}

function MatchesContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, status } = useSession()
  const [matches, setMatches] = useState<JobMatch[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filterScore, setFilterScore] = useState(0)

  const resumeAnalysisId = searchParams.get('analysisId')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (status === 'authenticated' && resumeAnalysisId) {
      fetchMatches()
    }
  }, [status, resumeAnalysisId])

  const fetchMatches = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/jobs/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeAnalysisId }),
      })

      if (!response.ok) {
        throw new Error('Failed to fetch matches')
      }

      const { matches } = await response.json()
      setMatches(matches || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Fetch matches error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApply = async (jobId: string) => {
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          resumeAnalysisId,
        }),
      })

      if (response.ok) {
        router.push('/dashboard/applications')
      }
    } catch (err) {
      console.error('Apply error:', err)
    }
  }

  const filteredMatches = matches.filter(m => m.match_score >= filterScore)

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="ml-3 text-muted-foreground">Finding perfect matches...</span>
      </div>
    )
  }

  if (!resumeAnalysisId) {
    return (
      <Card className="p-6">
        <p className="text-muted-foreground mb-4">
          No resume analysis selected. Please select a resume from your dashboard to view matches.
        </p>
        <Button onClick={() => router.push('/dashboard/resumes')}>
          Back to Resumes
        </Button>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Job Matches</h1>
        <p className="text-muted-foreground">
          Found {filteredMatches.length} job matches for your resume
        </p>
      </div>

      {error && (
        <Card className="p-4 bg-red-50 border-red-200">
          <p className="text-red-700">{error}</p>
        </Card>
      )}

      <Card className="p-4">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium">Minimum Match Score:</label>
          <input
            type="range"
            min="0"
            max="100"
            value={filterScore}
            onChange={(e) => setFilterScore(Number(e.target.value))}
            className="flex-1 cursor-pointer"
            placeholder='-'
          />
          <span className="text-lg font-bold text-primary">{filterScore}%</span>
        </div>
      </Card>

      {filteredMatches.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredMatches.map((match) => (
            <JobMatchCard
              key={match.id}
              job={match}
              onApply={handleApply}
            />
          ))}
        </div>
      ) : (
        <Card className="p-6 text-center">
          <p className="text-muted-foreground">
            {matches.length === 0
              ? 'No jobs available to match with at this time.'
              : `No jobs match your criteria (${filterScore}%+). Lower the slider to see more.`}
          </p>
        </Card>
      )}
    </div>
  )
}

// Main Page Export
export default function JobMatchesPage() {
  return (
    <DashboardLayout>
      <Suspense fallback={
        <div className="flex justify-center items-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }>
        <MatchesContent />
      </Suspense>
    </DashboardLayout>
  )
}