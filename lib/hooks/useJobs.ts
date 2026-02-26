import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { supabaseClient } from "@/lib/supabase"
import { useSession } from "next-auth/react"

export const useJobs = (limit = 50) => {
  return useQuery({
    queryKey: ["jobs", limit],
    queryFn: async () => {
      const { data, error } = await supabaseClient
        .from("jobs")
        .select("*")
        .order("posted_date", { ascending: false })
        .limit(limit)

      if (error) throw error
      return data
    },
  })
}

export const useJobMatches = (analysisId: string | null) => {
  return useQuery({
    queryKey: ["matches", analysisId],
    queryFn: async () => {
      if (!analysisId) return []

      const { data, error } = await supabaseClient
        .from("job_matches")
        .select("*, jobs(*)")
        .eq("resume_analysis_id", analysisId)
        .order("match_score", { ascending: false })

      if (error) throw error
      return data
    },
    enabled: !!analysisId,
  })
}


export const useApplications = () => {
  return useQuery({
    queryKey: ["applications"],
    queryFn: async () => {
      // ✅ Hit the backend API instead of the direct Supabase client
      const response = await fetch("/api/applications")
      if (!response.ok) return []
      return response.json()
    },
  })
}
export const useApplyToJob = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      jobId,
      resumeId,
      notes,
    }: {
      jobId: string
      resumeId: string
      notes?: string
    }) => {
      const response = await fetch("/api/applications/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, resumeId, notes }),
      })

      if (!response.ok) {
        throw new Error("Failed to apply to job")
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] })
    },
  })
}

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      applicationId,
      status,
    }: {
      applicationId: string
      status: string
    }) => {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error("Failed to update application")
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] })
    },
  })
}
