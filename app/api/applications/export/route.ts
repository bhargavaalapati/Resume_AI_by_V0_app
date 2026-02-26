import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../auth/[...nextauth]/route'
import { supabaseAdmin } from '@/lib/supabase'

// TODO: implement CSV export for user applications or matches

export async function GET(request: NextRequest) {
   const session: any = await getServerSession(authOptions as any)
    const user = session?.user as any
  if (!user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // fetch applications for the user
  const { data, error } = await supabaseAdmin
    .from('applications')
    .select('*,jobs(*)')
    .eq('user_id', user.id)

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 })
  }

  // convert to CSV (placeholder)
  const header = ['job_title', 'company', 'status', 'applied_date']
  const rows = (data || []).map((app: any) => [
    app.jobs?.title || '',
    app.jobs?.company || '',
    app.status,
    app.applied_date,
  ])
  const csv = [header.join(','), ...rows.map((r: any)=> r.join(','))].join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="applications.csv"',
    },
  })
}
