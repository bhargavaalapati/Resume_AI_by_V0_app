import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]/route"
import { supabaseAdmin } from "@/lib/supabase"
import { v4 as uuidv4 } from "uuid"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      )
    }

    if (!file.type.includes("pdf") && !file.type.includes("document")) {
      return NextResponse.json(
        { error: "Only PDF and document files are supported" },
        { status: 400 }
      )
    }

    const userId = session.user.id
    const fileId = uuidv4()
    const fileName = file.name
    const filePath = `${userId}/${fileId}/${fileName}`

    // Upload to Supabase storage
    const arrayBuffer = await file.arrayBuffer()
    const { data, error } = await supabaseAdmin.storage
      .from("resumes")
      .upload(filePath, new Uint8Array(arrayBuffer), {
        contentType: file.type,
      })

    if (error) {
      console.error("Storage error:", error)
      return NextResponse.json(
        { error: "Failed to upload file" },
        { status: 500 }
      )
    }

    // Create resume record in database
    const { data: resume, error: dbError } = await supabaseAdmin
      .from("resumes")
      .insert({
        user_id: userId,
        file_name: fileName,
        file_path: filePath,
        file_size: file.size,
      })
      .select()
      .single()

    if (dbError) {
      console.error("Database error:", dbError)
      return NextResponse.json(
        { error: "Failed to save resume" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      resume: resume,
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
