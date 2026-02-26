'use client'

import React from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, AlertCircle, Briefcase, GraduationCap } from 'lucide-react'

interface Analysis {
  // Update skills to reflect the actual object structure
  skills: {
    technical: string[];
    soft: string[];
  } | string[]; // Keeps fallback for simple arrays
  experience_years: number;
  // Update education to reflect the object structure from Gemini
  education: {
    degrees: Array<{
      degree: string;
      field: string;
      institution: string;
    }>;
  } | string[]; 
  strengths: string[];
  weaknesses: string[];
  match_score?: number;
  full_analysis?: string;
}

interface ResumeAnalysisProps {
  analysis: Analysis
}

export function ResumeAnalysis({ analysis }: ResumeAnalysisProps) {
  return (
    <div className="space-y-4">
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4">Resume Analysis</h2>
        
        {analysis.match_score && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold">Overall Score</span>
              <span className="text-2xl font-bold text-primary">{analysis.match_score}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full"
                style={{ width: `${analysis.match_score}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Experience */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Briefcase className="w-5 h-5" />
              <h3 className="font-semibold">Experience</h3>
            </div>
            <p className="text-lg font-bold text-primary">{analysis.experience_years} years</p>
          </div>

          {/* Education */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <GraduationCap className="w-5 h-5" />
              <h3 className="font-semibold">Education</h3>
            </div>
            <div className="space-y-2">
              {/* Check if education is the object structure we get from Gemini */}
              {analysis.education && typeof analysis.education === 'object' && (analysis.education as any).degrees ? (
                (analysis.education as any).degrees.map((edu: any, i: number) => (
                  <div key={i} className="text-sm">
                    <p className="font-medium text-foreground">{edu.degree} in {edu.field}</p>
                    <p className="text-muted-foreground">{edu.institution}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No education details found.</p>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Skills */}
      <Card className="p-6">
        <h3 className="font-semibold mb-3">Skills</h3>
        <div className="flex flex-wrap gap-2">
          {analysis.skills && typeof analysis.skills === 'object' && !Array.isArray(analysis.skills) ? (
            <>
              {/* Force bypass with 'as any' on every line */}
              {(analysis.skills as any).technical?.map((skill: any) => (
                <Badge key={skill} variant="default">
                  {skill}
                </Badge>
              ))}
              {(analysis.skills as any).soft?.map((skill: any) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </>
          ) : (analysis.skills as any) && Array.isArray(analysis.skills) ? (
            (analysis.skills as any).map((skill: any) => (
              <Badge key={skill} variant="secondary">
                {skill}
              </Badge>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No skills identified.</p>
          )}
        </div>
      </Card>
      
      {/* Strengths */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          <h3 className="font-semibold">Strengths</h3>
        </div>
        <ul className="space-y-2">
          {analysis.strengths?.map((strength, i) => (
            <li key={i} className="text-sm flex items-start gap-2">
              <span className="text-green-600 mt-1">•</span>
              <span>{strength}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Areas for Improvement */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <AlertCircle className="w-5 h-5 text-amber-600" />
          <h3 className="font-semibold">Areas for Improvement</h3>
        </div>
        <ul className="space-y-2">
          {analysis.weaknesses?.map((weakness, i) => (
            <li key={i} className="text-sm flex items-start gap-2">
              <span className="text-amber-600 mt-1">•</span>
              <span>{weakness}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Full Analysis */}
      {analysis.full_analysis && (
        <Card className="p-6">
          <h3 className="font-semibold mb-3">Detailed Analysis</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {analysis.full_analysis}
          </p>
        </Card>
      )}
    </div>
  )
}
