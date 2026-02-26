'use client'

import React, { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MapPin, Briefcase, AlertCircle, CheckCircle2 } from 'lucide-react'

interface JobMatch {
  id: string
  title: string
  company: string
  location?: string
  job_type?: string
  description: string
  salary_range?: string
  match_score: number
  matching_skills: string[]
  missing_skills: string[]
}

interface JobMatchCardProps {
  job: JobMatch
  onApply?: (jobId: string) => void
}

export function JobMatchCard({ job, onApply }: JobMatchCardProps) {
  const [isApplying, setIsApplying] = useState(false)

  const handleApply = async () => {
    setIsApplying(true)
    try {
      if (onApply) {
        onApply(job.id)
      }
    } finally {
      setIsApplying(false)
    }
  }

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className="mb-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="text-xl font-bold">{job.title}</h3>
            <p className="text-muted-foreground font-medium">{job.company}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-primary">{job.match_score}%</div>
            <p className="text-xs text-muted-foreground">Match Score</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
          {job.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {job.location}
            </span>
          )}
          {job.job_type && (
            <span className="flex items-center gap-1">
              <Briefcase className="w-4 h-4" />
              {job.job_type}
            </span>
          )}
          {job.salary_range && (
            <span>{job.salary_range}</span>
          )}
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
        {job.description}
      </p>

      <div className="space-y-4">
        {/* Matching Skills */}
        {job.matching_skills && job.matching_skills.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-sm font-semibold">Matching Skills</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {job.matching_skills.slice(0, 4).map((skill) => (
                <Badge key={skill} variant="outline" className="bg-green-50">
                  {skill}
                </Badge>
              ))}
              {job.matching_skills.length > 4 && (
                <Badge variant="outline">+{job.matching_skills.length - 4}</Badge>
              )}
            </div>
          </div>
        )}

        {/* Missing Skills */}
        {job.missing_skills && job.missing_skills.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span className="text-sm font-semibold">Skills to Learn</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {job.missing_skills.slice(0, 3).map((skill) => (
                <Badge key={skill} variant="outline" className="bg-amber-50">
                  {skill}
                </Badge>
              ))}
              {job.missing_skills.length > 3 && (
                <Badge variant="outline">+{job.missing_skills.length - 3}</Badge>
              )}
            </div>
          </div>
        )}
      </div>

      <Button 
        onClick={handleApply}
        disabled={isApplying}
        className="w-full mt-4"
      >
        {isApplying ? 'Applying...' : 'Apply Now'}
      </Button>
    </Card>
  )
}
