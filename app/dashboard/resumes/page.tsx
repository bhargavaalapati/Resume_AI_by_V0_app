'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import DashboardLayout from '@/components/DashboardLayout'
import { ResumeUpload } from '@/components/ResumeUpload'
import { ResumeAnalysis } from '@/components/ResumeAnalysis'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Loader2, FileText, Trash2, ArrowRight } from 'lucide-react'

interface Resume {
  id: string
  file_name: string
  uploaded_at: string
  analysis?: any
}

export default function ResumesPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [resumes, setResumes] = useState<Resume[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (status === 'authenticated') {
      fetchResumes()
    }
  }, [status])

  const fetchResumes = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/resumes')

      if (!response.ok) {
        throw new Error('Failed to fetch resumes')
      }

      const data = await response.json()
      setResumes(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Fetch error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUploadSuccess = (resumeId: string, response: any) => {
    const analysisData = response.analysis;

    const newResume = {
      id: resumeId,
      file_name: `Resume ${new Date().toLocaleDateString()}`,
      uploaded_at: new Date().toISOString(),
      analysis: analysisData, 
    }
   
    setResumes([newResume, ...resumes])
    setSelectedResume(newResume)
  }

  const handleDelete = async (resumeId: string) => {
    try {
      const response = await fetch(`/api/resumes/${resumeId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setResumes(resumes.filter(r => r.id !== resumeId))
        if (selectedResume?.id === resumeId) {
          setSelectedResume(null)
        }
      }
    } catch (err) {
      console.error('Delete error:', err)
    }
  }

  // FIX: Bulletproof extraction of the Analysis ID to prevent empty Matches page
  const handleViewMatches = (resumeId: string) => {
    const resume = resumes.find(r => r.id === resumeId)
    const analysisId = resume?.analysis?.id || (resume?.analysis && resume.analysis[0]?.id)
    
    if (analysisId) {
      router.push(`/dashboard/matches?analysisId=${analysisId}`)
    } else {
      alert("Analysis data not found for this resume. Please ensure it finished analyzing.")
    }
  }

  if (status === 'loading' || isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Resume Manager</h1>
          <p className="text-muted-foreground">
            Upload and analyze your resumes to get job matches
          </p>
        </div>

        {error && (
          <Card className="p-4 bg-red-50 border-red-200">
            <p className="text-red-700">{error}</p>
          </Card>
        )}

        {!selectedResume ? (
          <>
            <ResumeUpload onUploadSuccess={handleUploadSuccess} />

            {resumes.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Your Resumes</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {resumes.map((resume) => (
                    <Card
                      key={resume.id}
                      className="p-4 hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => setSelectedResume(resume)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3 flex-1">
                          <FileText className="w-5 h-5 text-primary" />
                          <div className="flex-1">
                            <h3 className="font-semibold">{resume.file_name}</h3>
                            <p className="text-xs text-muted-foreground">
                              {new Date(resume.uploaded_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        {resume.analysis && (
                          <Badge>Analyzed</Badge>
                        )}
                      </div>

                      <div className="flex gap-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedResume(resume)
                          }}
                        >
                          View
                        </Button>
                        {resume.analysis && (
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleViewMatches(resume.id)
                            }}
                          >
                            See Matches
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDelete(resume.id)
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <Button
              variant="outline"
              onClick={() => setSelectedResume(null)}
            >
              ← Back to Resumes
            </Button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {selectedResume.analysis && (
                  <ResumeAnalysis analysis={selectedResume.analysis} />
                )}
              </div>

              <div className="space-y-4">
                <Card className="p-6">
                  <h3 className="font-semibold mb-4">Next Steps</h3>
                  <Button
                    className="w-full mb-2"
                    onClick={() => handleViewMatches(selectedResume.id)}
                    disabled={!selectedResume.analysis}
                  >
                    View Job Matches
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setSelectedResume(null)}
                  >
                    Upload Another
                  </Button>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}