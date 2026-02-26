import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Await the params to satisfy Next.js 16
    const resolvedParams = await params
    const applicationId = resolvedParams.id

    // 2. Delete the application using your admin bypass
    const { error } = await supabaseAdmin
      .from('applications')
      .delete()
      .eq('id', applicationId)

    if (error) {
      console.error("Delete error:", error)
      return NextResponse.json({ error: "Failed to delete" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}