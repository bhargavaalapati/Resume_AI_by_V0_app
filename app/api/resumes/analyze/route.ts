import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]/route"
import { supabaseAdmin } from "@/lib/supabase"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!)

export async function POST(request: NextRequest) {
  try {
    const session: any = await getServerSession(authOptions as any)
    const user = session?.user as any

    if (!user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { resumeId } = await request.json()

    if (!resumeId) {
      return NextResponse.json(
        { error: "Resume ID is required" },
        { status: 400 }
      )
    }

    // Get resume from database
    const { data: resume, error: resumeError } = await supabaseAdmin
      .from("resumes")
      .select("*")
      .eq("id", resumeId)
      .eq("user_id", user.id)
      .single()

    if (resumeError || !resume) {
      return NextResponse.json(
        { error: "Resume not found" },
        { status: 404 }
      )
    }

    // Download file from storage
    const { data, error: downloadError } = await supabaseAdmin.storage
      .from("resumes")
      .download(resume.file_path)

    if (downloadError || !data) {
      return NextResponse.json(
        { error: "Failed to download resume" },
        { status: 500 }
      )
    }

    // Convert PDF to text (simplified - in production you'd use pdfjs or similar)
    // TODO: support additional formats (DOCX, TXT) and use a proper parsing library.
    // For now, we'll send the file to Gemini for analysis
    const buffer = await data.arrayBuffer()
    const base64 = Buffer.from(buffer).toString("base64")

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

    const analysisPrompt = `
    Analyze this resume and provide a detailed JSON response with the following structure:
    {
      "skills": {
        "technical": ["skill1", "skill2", ...],
        "soft": ["skill1", "skill2", ...]
      },
      "experience_years": number,
      "education": {
        "degrees": [
          {
            "degree": "Bachelor's",
            "field": "Computer Science",
            "institution": "University Name"
          }
        ]
      },
      "strengths": ["strength1", "strength2", ...],
      "weaknesses": ["area_for_improvement1", ...],
      "match_score": number,
      "summary": "Brief summary of the candidate"
    }
    
    Respond ONLY with valid JSON, no additional text.
    `

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: resume.file_path.endsWith(".pdf") 
            ? "application/pdf"
            : "application/msword",
          data: base64,
        },
      },
      analysisPrompt,
    ])

    let analysisData
    try {
      const responseText = result.response.text()
      // --- FIX: Strip out markdown formatting that Gemini might wrap the JSON in ---
      const cleanedText = responseText.replace(/```(?:json)?\n?|```/gi, '').trim()
      analysisData = JSON.parse(cleanedText)
    } catch (e) {
      console.error("Failed to parse Gemini response:", e)
      return NextResponse.json(
        { error: "Failed to parse analysis response" },
        { status: 500 }
      )
    }

    // Save analysis to database
    const { data: analysis, error: analysisError } = await supabaseAdmin
      .from("resume_analyses")
      .insert({
        resume_id: resumeId,
        skills: analysisData.skills || {},
        experience_years: analysisData.experience_years || 0,
        education: analysisData.education || {},
        strengths: analysisData.strengths || [],
        weaknesses: analysisData.weaknesses || [],
        match_score: analysisData.match_score || 0,
        full_analysis: analysisData.summary || "",
      })
      .select()
      .single()

    if (analysisError) {
      console.error("Database error:", analysisError)
      return NextResponse.json(
        { error: "Failed to save analysis" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      analysis: analysis,
    })
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}