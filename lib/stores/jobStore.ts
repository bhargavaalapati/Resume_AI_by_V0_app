import { create } from "zustand"

export interface Job {
  id: string
  title: string
  company: string
  description: string
  required_skills: Record<string, string[]>
  location: string | null
  job_type: string | null
  salary_range: string | null
  posted_date: string
  external_url: string | null
  created_at: string
  updated_at: string
}

export interface JobMatch {
  id: string
  resume_analysis_id: string
  job_id: string
  match_score: number
  matching_skills: Record<string, string[]>
  missing_skills: Record<string, string[]>
  created_at: string
  updated_at: string
  job?: Job
}

export interface Application {
  id: string
  user_id: string
  job_id: string
  resume_id: string
  status: "applied" | "interviewed" | "rejected" | "offer"
  applied_date: string
  notes: string | null
  created_at: string
  updated_at: string
}

interface JobStore {
  jobs: Job[]
  matches: JobMatch[]
  applications: Application[]
  isLoading: boolean
  error: string | null

  // Actions
  setJobs: (jobs: Job[]) => void
  setMatches: (matches: JobMatch[]) => void
  setApplications: (applications: Application[]) => void
  addApplication: (application: Application) => void
  updateApplicationStatus: (appId: string, status: string) => void
  setIsLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useJobStore = create<JobStore>((set) => ({
  jobs: [],
  matches: [],
  applications: [],
  isLoading: false,
  error: null,

  setJobs: (jobs) => set({ jobs }),
  setMatches: (matches) => set({ matches }),
  setApplications: (applications) => set({ applications }),
  addApplication: (application) =>
    set((state) => ({
      applications: [...state.applications, application],
    })),
  updateApplicationStatus: (appId, status) =>
    set((state) => ({
      applications: state.applications.map((app) =>
        app.id === appId ? { ...app, status: status as any } : app
      ),
    })),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}))
