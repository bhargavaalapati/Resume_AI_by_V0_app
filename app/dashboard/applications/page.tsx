'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Loader2, Calendar, MapPin, Briefcase } from 'lucide-react'

interface Application {
  id: string
  status: string
  applied_date: string
  notes?: string
  job: {
    id: string
    title: string
    company: string
    location?: string
    job_type?: string
    salary_range?: string
  }
}

export default function ApplicationsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (status === 'authenticated') {
      fetchApplications()
    }
  }, [status])

  const fetchApplications = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/applications')

      if (!response.ok) {
        throw new Error('Failed to fetch applications')
      }

      const data = await response.json()
      setApplications(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Fetch error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle application withdrawal
  const handleWithdraw = async (applicationId: string) => {
    if (!confirm("Are you sure you want to withdraw this application?")) return;

    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Update local state instantly to remove the deleted application
        setApplications(prev => prev.filter(app => app.id !== applicationId));
      } else {
        alert("Failed to withdraw application.");
      }
    } catch (err) {
      console.error("Withdrawal error:", err);
    }
  }

  // Handle editing notes (Phase 1 implementation)
  const handleEditNotes = (appId: string) => {
    const newNote = prompt("Enter your notes for this application:");
    if (newNote !== null) {
      alert("Note saved locally! (Backend sync coming in Phase 2)");
      // Update local state to show the new note immediately
      setApplications(prev => prev.map(app => 
        app.id === appId ? { ...app, notes: newNote } : app
      ));
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return 'bg-blue-100 text-blue-800'
      case 'interview':
        return 'bg-yellow-100 text-yellow-800'
      case 'offer':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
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
          <h1 className="text-3xl font-bold mb-2">Application Tracker</h1>
          <p className="text-muted-foreground">
            Track your job applications and their status
          </p>
        </div>

        {error && (
          <Card className="p-4 bg-red-50 border-red-200">
            <p className="text-red-700">{error}</p>
          </Card>
        )}

        {applications.length > 0 ? (
          <div className="space-y-4">
            {applications.map((app) => (
              <Card key={app.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold">{app.job.title}</h3>
                      <Badge className={getStatusColor(app.status)}>
                        {app.status}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground font-medium mb-2">
                      {app.job.company}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
                  {app.job.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {app.job.location}
                    </span>
                  )}
                  {app.job.job_type && (
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      {app.job.job_type}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(app.applied_date).toLocaleDateString()}
                  </span>
                </div>

                {app.job.salary_range && (
                  <p className="text-sm font-semibold text-primary mb-4">
                    {app.job.salary_range}
                  </p>
                )}

                {app.notes && (
                  <p className="text-sm bg-muted p-3 rounded mb-4">
                    {app.notes}
                  </p>
                )}

                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleEditNotes(app.id)}
                  >
                    Edit Notes
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => handleWithdraw(app.id)}
                  >
                    Withdraw
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground mb-4">
              You haven't applied to any jobs yet.
            </p>
            <Button onClick={() => router.push('/dashboard')}>
              Find Job Matches
            </Button>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}