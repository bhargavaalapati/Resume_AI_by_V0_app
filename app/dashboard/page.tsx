"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useResumes } from "@/lib/hooks/useResumes"
import { useApplications } from "@/lib/hooks/useJobs"
import { useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import DashboardLayout from "@/components/DashboardLayout"

export default function DashboardPage() {
  const { data: session } = useSession()
  const { data: resumes = [] } = useResumes() as any
  const { data: applications = [] } = useApplications() as any
  const queryClient = useQueryClient()

  // FIX: Force a sync every time the dashboard mounts
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["resumes"] })
    queryClient.invalidateQueries({ queryKey: ["applications"] })
  }, [queryClient])

  const recentResumes = resumes?.slice(0, 3) || []
  const recentApplications = applications?.slice(0, 3) || []

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Welcome, {session?.user?.name || "Developer"}!</h1>
          <p className="text-muted-foreground">
            Manage your resumes and track job applications
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Resumes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{resumes?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Uploaded resumes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Applications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{applications?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total applications
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {applications?.filter((a: any) => a.status === "applied").length || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Pending responses
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Resumes */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Resumes</h2>
            <Link href="/dashboard/resumes">
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </div>
          {recentResumes.length > 0 ? (
            <div className="space-y-2">
              {recentResumes.map((resume: any) => (
                <Card key={resume.id} className="hover:bg-accent cursor-pointer">
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{resume.file_name}</p>
                        <p className="text-sm text-muted-foreground">
                          Uploaded {new Date(resume.created_at || resume.uploaded_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Link href={`/dashboard/resumes`}>
                        <Button size="sm">View</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-muted-foreground">
                  No resumes yet.{" "}
                  <Link href="/dashboard/resumes" className="text-primary hover:underline">
                    Upload one now
                  </Link>
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recent Applications */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Applications</h2>
            <Link href="/dashboard/applications">
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </div>
          {recentApplications.length > 0 ? (
            <div className="space-y-2">
              {recentApplications.map((app: any) => (
                <Card key={app.id} className="hover:bg-accent">
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium">
                          {app.jobs?.title || app.job?.title || "Job"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {app.jobs?.company || app.job?.company} · Applied {new Date(app.applied_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-sm font-medium px-2 py-1 rounded ${
                          app.status === "applied" ? "bg-blue-50 text-blue-700" :
                          app.status === "interviewed" ? "bg-purple-50 text-purple-700" :
                          app.status === "offer" ? "bg-green-50 text-green-700" :
                          "bg-red-50 text-red-700"
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-muted-foreground">
                  No applications yet.{" "}
                  <Link href="/dashboard/resumes" className="text-primary hover:underline">
                    Find Job Matches
                  </Link>
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}