import { create } from "zustand"

export interface Resume {
  id: string
  user_id: string
  file_name: string
  file_path: string
  file_size: number | null
  extracted_text: string | null
  uploaded_at: string
  created_at: string
  updated_at: string
}

export interface ResumeAnalysis {
  id: string
  resume_id: string
  skills: Record<string, string[]>
  experience_years: number
  education: Record<string, unknown>
  strengths: string[]
  weaknesses: string[]
  match_score: number
  full_analysis: string
  analyzed_at: string
  created_at: string
  updated_at: string
}

interface ResumeStore {
  resumes: Resume[]
  selectedResume: Resume | null
  currentAnalysis: ResumeAnalysis | null
  isLoading: boolean
  error: string | null

  // Actions
  setResumes: (resumes: Resume[]) => void
  addResume: (resume: Resume) => void
  setSelectedResume: (resume: Resume | null) => void
  setCurrentAnalysis: (analysis: ResumeAnalysis | null) => void
  setIsLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useResumeStore = create<ResumeStore>((set) => ({
  resumes: [],
  selectedResume: null,
  currentAnalysis: null,
  isLoading: false,
  error: null,

  setResumes: (resumes) => set({ resumes }),
  addResume: (resume) =>
    set((state) => ({
      resumes: [...state.resumes, resume],
    })),
  setSelectedResume: (resume) => set({ selectedResume: resume }),
  setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}))
