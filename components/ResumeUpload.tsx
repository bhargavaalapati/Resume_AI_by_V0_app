'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Upload, Loader2 } from 'lucide-react'

interface ResumeUploadProps {
  onUploadSuccess: (resumeId: string, analysis: any) => void
}

export function ResumeUpload({ onUploadSuccess }: ResumeUploadProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF file')
      return
    }

    setFileName(file.name)
    setError(null)
    setIsLoading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const uploadResponse = await fetch('/api/resumes/upload', {
        method: 'POST',
        body: formData,
      })

      if (!uploadResponse.ok) {
        throw new Error('Upload failed')
      }

      // --- FIX: Correctly extract the ID from the nested resume object ---
      const uploadData = await uploadResponse.json()
      const actualResumeId = uploadData.resume.id

      // Analyze the resume using the extracted ID
      const analysisResponse = await fetch('/api/resumes/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId: actualResumeId }), 
      })

      if (!analysisResponse.ok) {
        throw new Error('Analysis failed')
      }

      const analysis = await analysisResponse.json()
      onUploadSuccess(actualResumeId, analysis)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Upload error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full p-6 border-2 border-dashed">
      <div className="flex flex-col items-center gap-4">
        <Upload className="w-12 h-12 text-muted-foreground" />
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-1">Upload Your Resume</h3>
          <p className="text-sm text-muted-foreground">
            {fileName || 'Drag and drop or click to select a PDF file'}
          </p>
        </div>
        
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          disabled={isLoading}
          className="hidden"
          id="resume-upload"
          placeholder='Upload Your Resume....'
        />
        
        <Button
          onClick={() => document.getElementById('resume-upload')?.click()}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}
          {isLoading ? 'Processing...' : 'Choose PDF File'}
        </Button>

        {error && (
          <p className="text-sm text-red-500 mt-2">{error}</p>
        )}
      </div>
    </Card>
  )
}