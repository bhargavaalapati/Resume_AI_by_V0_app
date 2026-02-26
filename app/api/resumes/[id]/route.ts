import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials')
}

const supabase = createClient(supabaseUrl, supabaseKey)

// FIX: Update the type to reflect that params is a Promise in Next.js 16+
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session: any = await getServerSession()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // FIX: Await the params before trying to read the ID
    const resolvedParams = await params
    const resumeId = resolvedParams.id

    // Verify user owns the resume
    const { data: resume, error: resumeError } = await supabase
      .from('resumes')
      .select('user_id, file_path')
      .eq('id', resumeId)
      .single()

    if (resumeError) {
      return NextResponse.json(
        { error: 'Resume not found' },
        { status: 404 }
      )
    }

    // Get user ID safely
    const { data: user, error: userError } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', session.user.email)
      .single()

    // Safely check if the query failed, the user doesn't exist, OR the IDs don't match
    if (userError || !user || user.id !== resume.user_id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Delete file from storage
    if (resume.file_path) {
      await supabase.storage
        .from('resumes')
        .remove([resume.file_path])
    }

    // Delete resume (cascade will delete analyses and matches)
    const { error: deleteError } = await supabase
      .from('resumes')
      .delete()
      .eq('id', resumeId)

    if (deleteError) {
      return NextResponse.json(
        { error: 'Failed to delete resume' },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: 'Resume deleted successfully' })
  } catch (error) {
    console.error('Delete resume error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}