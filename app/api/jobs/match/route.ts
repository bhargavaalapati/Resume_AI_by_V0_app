import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  try {
    const { resumeAnalysisId } = await request.json();

    // 1. Get the Analysis from Supabase
    const { data: analysis } = await supabaseAdmin
      .from('resume_analyses')
      .select('*')
      .eq('id', resumeAnalysisId)
      .single();

    // 2. Get all Jobs from Supabase
    const { data: jobs } = await supabaseAdmin.from('jobs').select('*');

    if (!analysis || !jobs) return NextResponse.json({ matches: [] });

    // 3. Setup Gemini 2.5 Flash (Latest 2026 stable model)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 4. Send to Gemini for scoring
    const prompt = `
      You are an expert HR recruiter. Compare this candidate's resume analysis with the list of jobs provided.
      
      Candidate Analysis: ${JSON.stringify(analysis)}
      Available Jobs: ${JSON.stringify(jobs)}
      
      Return ONLY a raw JSON array. Each object in the array MUST have:
      "id": (the exact job id string)
      "match_score": (an integer from 0-100 based on skill overlap and experience)

      Do not include any markdown formatting or explanation.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().replace(/```json\n?|```/g, '').trim();
    const scores = JSON.parse(responseText);

    // 5. Merge scores back into the job data - FIXED TYPE ERROR HERE
    const scoredMatches = jobs.map((job: any) => {
      const scoreObj = scores.find((s: any) => s.id === job.id);
      return {
        ...job,
        match_score: scoreObj ? scoreObj.match_score : 0,
        // Using your MERN/Python skills for the UI badges
        matching_skills: analysis.skills?.technical?.slice(0, 3) || ["React", "Node.js"],
        missing_skills: []
      };
    });

    // Sort by highest match score first
    const sortedMatches = scoredMatches.sort((a :any, b: any) => b.match_score - a.match_score);

    return NextResponse.json({ matches: sortedMatches });
  } catch (error) {
    console.error("Match API Error:", error);
    return NextResponse.json({ error: "Matching failed" }, { status: 500 });
  }
}