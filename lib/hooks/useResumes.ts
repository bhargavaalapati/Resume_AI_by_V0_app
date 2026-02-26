import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { supabaseClient } from "@/lib/supabase"
import { useSession } from "next-auth/react"

// ✅ 1. Updated useResumes to hit your working API
export const useResumes = () => {
  return useQuery({
    queryKey: ["resumes"],
    queryFn: async () => {
      const response = await fetch("/api/resumes")
      if (!response.ok) return []
      return response.json()
    },
  })
}

// ✅ 2. Updated useResumeAnalysis to hit your API (if needed)
export const useResumeAnalysis = (resumeId: string | null) => {
  return useQuery({
    queryKey: ["analysis", resumeId],
    queryFn: async () => {
      if (!resumeId) return null
      // Assuming you have a GET route for this, or fallback to your previous logic if it worked
      const response = await fetch(`/api/resumes/analyze?resumeId=${resumeId}`)
      if (!response.ok) return null
      return response.json()
    },
    enabled: !!resumeId,
  })
}

export const useUploadResume = () => {
  const queryClient = useQueryClient()
  const { data: session } = useSession() // Fix: Add session inside the hook
  const user = session?.user as any

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/resumes/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Failed to upload resume")
      }

      return response.json()
    },
      // Inside useUploadResume hook
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["resumes", user?.id] })
  },
  })
}

export const useAnalyzeResume = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (resumeId: string) => {
      const response = await fetch("/api/resumes/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId }),
      })

      if (!response.ok) {
        throw new Error("Failed to analyze resume")
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analysis"] })
      queryClient.invalidateQueries({ queryKey: ["resumes"] }) // Refresh list to show 'Analyzed' badge
    },
  })
}