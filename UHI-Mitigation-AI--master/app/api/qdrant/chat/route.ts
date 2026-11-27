import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"

interface QdrantChatRequest {
  message: string
  qdrantResults?: Array<{
    id: number
    score: number
    payload: any
  }>
}

async function generateWithGroqAPI(prompt: string, maxTokens = 1000) {
  // Try Groq first (FREE)
  if (process.env.GROQ_API_KEY) {
    try {
      const { createGroq } = await import("@ai-sdk/groq")
      const groq = createGroq({ apiKey: process.env.GROQ_API_KEY })

      const { text } = await generateText({
        model: groq("llama-3.1-8b-instant"),
        prompt,
        maxTokens,
      })

      console.log("[v0] Response generated with Groq (FREE)")
      return text
    } catch (error: any) {
      console.log("[v0] Groq failed, trying next provider:", error.message)
    }
  }

  // Try Google Gemini (FREE)
  if (process.env.GOOGLE_API_KEY) {
    try {
      const { createGoogleGenerativeAI } = await import("@ai-sdk/google")
      const google = createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_API_KEY })

      const { text } = await generateText({
        model: google("gemini-1.5-flash"),
        prompt,
        maxTokens,
      })

      console.log("[v0] Response generated with Google Gemini (FREE)")
      return text
    } catch (error: any) {
      console.log("[v0] Gemini failed, trying next provider:", error.message)
    }
  }

  // Try OpenAI (PAID)
  if (process.env.OPENAI_API_KEY) {
    try {
      const { openai } = await import("@ai-sdk/openai")

      const { text } = await generateText({
        model: openai("gpt-4o-mini"),
        prompt,
        maxTokens,
      })

      console.log("[v0] Response generated with OpenAI (PAID)")
      return text
    } catch (error: any) {
      console.log("[v0] OpenAI failed:", error.message)
      throw error
    }
  }

  throw new Error("No valid AI provider available. Please add GROQ_API_KEY to your environment variables")
}

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Qdrant Chat API called")

    const { message, qdrantResults = [] }: QdrantChatRequest = await request.json()

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    // Format Qdrant results for context
    let qdrantContext = ""
    if (qdrantResults.length > 0) {
      qdrantContext = `
        Based on the following Urban Heat Island data from the Qdrant vector database:
        
        ${qdrantResults
          .map((result, index) => {
            const city = result.payload
            return `
          City ${index + 1} (${Math.round(result.score * 100)}% match):
          - Name: ${city["City Name"] || `City_${result.id}`}
          - Temperature: ${city["Temperature (°C)"]?.toFixed(1)}°C
          - Location: ${city.Latitude?.toFixed(2)}, ${city.Longitude?.toFixed(2)}
          - Elevation: ${city["Elevation (m)"]?.toFixed(0)}m
          - Land Cover: ${city["Land Cover"]}
          - Population Density: ${city["Population Density (people/km²)"]?.toLocaleString()} people/km²
          - Energy Consumption: ${city["Energy Consumption (kWh)"]?.toLocaleString()} kWh
          - Air Quality Index: ${city["Air Quality Index (AQI)"]}
          - Urban Greenness: ${city["Urban Greenness Ratio (%)"]?.toFixed(1)}%
          - Health Impact: ${city["Health Impact (Mortality Rate/100k)"]?.toFixed(1)} per 100k
          - Wind Speed: ${city["Wind Speed (km/h)"]?.toFixed(1)} km/h
          - Humidity: ${city["Humidity (%)"]?.toFixed(1)}%
          - Annual Rainfall: ${city["Annual Rainfall (mm)"]?.toFixed(0)}mm
          - GDP per Capita: $${city["GDP per Capita (USD)"]?.toLocaleString()}
          `
          })
          .join("\n")}
      `
    }

    console.log("[v0] Generating response with real Groq API...")

    const text = await generateWithGroqAPI(
      `
      You are an expert Urban Heat Island (UHI) mitigation specialist and environmental data analyst. 
      
      ${qdrantContext}
      
      User Question: ${message}
      
      Please provide a comprehensive, well-structured response in the following format:

      ## 🌡️ Analysis Summary
      [Brief overview of the key findings from the data]

      ## 📊 Key Data Insights
      [Bullet points highlighting the most important metrics and patterns]
      • Temperature patterns: [specific values and comparisons]
      • Environmental factors: [air quality, greenness, etc.]
      • Urban characteristics: [population, energy consumption, etc.]

      ## 🎯 Critical Findings
      [Most significant observations that require attention]
      1. [Finding 1 with specific data]
      2. [Finding 2 with specific data]
      3. [Finding 3 with specific data]

      ## 💡 Recommended Actions
      [Specific, actionable mitigation strategies]
      ### Immediate Actions (0-6 months):
      • [Action 1]
      • [Action 2]
      
      ### Medium-term Strategies (6-24 months):
      • [Strategy 1]
      • [Strategy 2]
      
      ### Long-term Planning (2+ years):
      • [Plan 1]
      • [Plan 2]

      ## 🔍 Technical Recommendations
      [Specific technical solutions based on the data]
      
      ## 📈 Expected Outcomes
      [Quantified benefits and improvements expected from implementing recommendations]

      Guidelines:
      - Use actual city names and specific data values throughout
      - Include quantitative comparisons (e.g., "City A shows 15% better air quality than City B")
      - Provide evidence-based reasoning for all recommendations
      - Use emojis and formatting for better readability
      - Keep each section concise but informative
      - Focus on actionable insights rather than general information
      
      If no specific data is provided, structure your response similarly but focus on general UHI principles and best practices.
    `,
      2000,
    )

    console.log("[v0] Real AI response generated successfully")

    return NextResponse.json({
      response: text,
      timestamp: new Date().toISOString(),
      provider: "Real AI (Groq/Gemini/OpenAI)",
      dataPoints: qdrantResults.length,
    })
  } catch (error: any) {
    console.error("Qdrant Chat API Error:", error)

    let errorMessage = "Failed to generate response"
    if (error.message?.includes("No valid AI provider")) {
      errorMessage = "No AI provider configured. Please add GROQ_API_KEY to your environment variables"
    } else if (error.message?.includes("quota")) {
      errorMessage = "API quota exceeded. Try using a free provider like Groq or Google Gemini."
    } else if (error.message?.includes("rate limit")) {
      errorMessage = "Rate limit exceeded. Please wait a moment and try again."
    } else if (error.message?.includes("invalid")) {
      errorMessage = "Invalid API key. Please check your API configuration."
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: error.message,
      },
      { status: 500 },
    )
  }
}
