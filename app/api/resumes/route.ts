import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials')
}

const supabase = createClient(supabaseUrl, supabaseKey)

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user ID from Supabase
    const { data: user, error: userError } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', session.user.email)
      .single()

    if (userError) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get resumes with analyses
    const { data: resumes, error: resumesError } = await supabase
      .from('resumes')
      .select(`
        id,
        file_name,
        uploaded_at,
        resume_analyses (
          id,
          skills,
          experience_years,
          education,
          strengths,
          weaknesses,
          full_analysis,
          match_score
        )
      `)
      .eq('user_id', user.id)
      .order('uploaded_at', { ascending: false })

    if (resumesError) {
      return NextResponse.json(
        { error: 'Failed to fetch resumes' },
        { status: 500 }
      )
    }

    // Format response with analysis data
    const formattedResumes = resumes.map((resume: any) => ({
      id: resume.id,
      file_name: resume.file_name,
      uploaded_at: resume.uploaded_at,
      analysis: resume.resume_analyses?.[0] || null,
    }))

    return NextResponse.json(formattedResumes)
  } catch (error) {
    console.error('Fetch resumes error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
