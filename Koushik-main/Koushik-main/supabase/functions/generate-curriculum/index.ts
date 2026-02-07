import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CurriculumRequest {
  skill: string;
  educationLevel: string;
  numSemesters: number;
  weeklyHours: number;
  industryFocus: string;
  ollamaUrl?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const {
      skill,
      educationLevel,
      numSemesters,
      weeklyHours,
      industryFocus,
      ollamaUrl = "http://host.docker.internal:11434"
    }: CurriculumRequest = await req.json();

    const prompt = `You are an expert curriculum designer. Generate a comprehensive, detailed curriculum based on the following parameters:

Skill/Subject: ${skill}
Education Level: ${educationLevel}
Number of Semesters: ${numSemesters}
Weekly Hours: ${weeklyHours}
Industry Focus: ${industryFocus}

Please provide a detailed curriculum that includes:

1. Overall Course Structure:
   - Course title
   - Course description (2-3 paragraphs)
   - Learning objectives (5-7 key objectives)

2. Semester-wise Breakdown:
   For each of the ${numSemesters} semester(s), provide:
   - Semester title
   - Main topics covered (5-8 topics)
   - Key learning outcomes
   - Recommended projects or assessments

3. Topic Details:
   For major topics, include:
   - Topic name
   - Estimated hours
   - Subtopics or key concepts
   - Prerequisites (if any)

4. Industry Alignment:
   - How this curriculum aligns with ${industryFocus} industry needs
   - Practical applications
   - Career pathways

Please format the response as a structured JSON object with clear sections for easy parsing and display.`;

    const ollamaResponse = await fetch(`${ollamaUrl}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "granite3.1-dense:2b",
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
        }
      }),
    });

    if (!ollamaResponse.ok) {
      throw new Error(`Ollama API error: ${ollamaResponse.statusText}`);
    }

    const ollamaData = await ollamaResponse.json();

    return new Response(
      JSON.stringify({
        success: true,
        curriculum: ollamaData.response,
        metadata: {
          model: "granite3.1-dense:2b",
          skill,
          educationLevel,
          numSemesters,
          weeklyHours,
          industryFocus,
        },
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error generating curriculum:", error);

    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
