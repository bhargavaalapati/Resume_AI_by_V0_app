import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client for use in browser (with RLS)
export const supabaseClient = createClient(supabaseUrl, supabaseAnonKey)

// Server client for API routes (with admin privileges)
// We check typeof window to ensure this only runs on the server, preventing browser crashes!
export const supabaseAdmin = 
  typeof window === 'undefined' && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : ({} as any)

// Client factory for server components with session
export const createServerSupabaseClient = (accessToken?: string) => {
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: accessToken
        ? {
            Authorization: `Bearer ${accessToken}`,
          }
        : {},
    },
  })
}

// Types for database
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
          password_hash?: string
        }
        Insert: {
          id?: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          password_hash?: string
        }
        Update: {
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          updated_at?: string
        }
      }
      resumes: {
        Row: {
          id: string
          user_id: string
          file_name: string
          file_path: string
          file_size: number | null
          extracted_text: string | null
          uploaded_at: string
          updated_at: string
          created_at: string
        }
        Insert: {
          user_id: string
          file_name: string
          file_path: string
          file_size?: number
          extracted_text?: string
        }
        Update: {
          file_name?: string
          extracted_text?: string
          updated_at?: string
        }
      }
      resume_analyses: {
        Row: {
          id: string
          resume_id: string
          skills: Record<string, unknown> | null
          experience_years: number | null
          education: Record<string, unknown> | null
          strengths: string[] | null
          weaknesses: string[] | null
          match_score: number | null
          analyzed_at: string
          full_analysis: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          resume_id: string
          skills?: Record<string, unknown>
          experience_years?: number
          education?: Record<string, unknown>
          strengths?: string[]
          weaknesses?: string[]
          match_score?: number
          full_analysis?: string
        }
        Update: {
          skills?: Record<string, unknown>
          experience_years?: number
          education?: Record<string, unknown>
          strengths?: string[]
          weaknesses?: string[]
          match_score?: number
          full_analysis?: string
          updated_at?: string
        }
      }
      jobs: {
        Row: {
          id: string
          title: string
          company: string
          description: string
          required_skills: Record<string, unknown> | null
          location: string | null
          job_type: string | null
          salary_range: string | null
          posted_date: string
          external_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          title: string
          company: string
          description: string
          required_skills?: Record<string, unknown>
          location?: string
          job_type?: string
          salary_range?: string
          external_url?: string
        }
        Update: {
          title?: string
          description?: string
          required_skills?: Record<string, unknown>
          location?: string
          updated_at?: string
        }
      }
      job_matches: {
        Row: {
          id: string
          resume_analysis_id: string
          job_id: string
          match_score: number | null
          matching_skills: Record<string, unknown> | null
          missing_skills: Record<string, unknown> | null
          created_at: string
          updated_at: string
        }
        Insert: {
          resume_analysis_id: string
          job_id: string
          match_score?: number
          matching_skills?: Record<string, unknown>
          missing_skills?: Record<string, unknown>
        }
        Update: {
          match_score?: number
          matching_skills?: Record<string, unknown>
          missing_skills?: Record<string, unknown>
          updated_at?: string
        }
      }
      applications: {
        Row: {
          id: string
          user_id: string
          job_id: string
          resume_id: string
          status: string
          applied_date: string
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          job_id: string
          resume_id: string
          status?: string
          notes?: string
        }
        Update: {
          status?: string
          notes?: string
          updated_at?: string
        }
      }
    }
  }
}
