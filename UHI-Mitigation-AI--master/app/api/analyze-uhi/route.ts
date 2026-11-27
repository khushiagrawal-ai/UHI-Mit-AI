import { type NextRequest, NextResponse } from "next/server"
import { generateObject, generateText } from "ai"
import { z } from "zod"

interface UHIAnalysisRequest {
  temperature: number
  humidity: number
  vegetation: number
  buildingDensity: number
  windSpeed: number
  location: {
    lat: number
    lng: number
  }
}

interface UHIAnalysisResponse {
  heatIntensity: number
  riskLevel: "low" | "moderate" | "high" | "extreme"
  recommendations: Array<{
    strategy: string
    priority: "high" | "medium" | "low"
    effectiveness: number
    description: string
    estimatedCost: string
    timeframe: string
  }>
  predictions: {
    nextHour: number
    next6Hours: number
    next24Hours: number
  }
  usingFallback: boolean
}

const analysisSchema = z.object({
  heatIntensity: z.number().min(0).max(10),
  riskLevel: z.enum(["low", "moderate", "high", "extreme"]),
  recommendations: z.array(
    z.object({
      strategy: z.string(),
      priority: z.enum(["high", "medium", "low"]),
      effectiveness: z.number().min(0).max(100),
      description: z.string(),
      estimatedCost: z.string(),
      timeframe: z.string(),
    }),
  ),
  predictions: z.object({
    nextHour: z.number(),
    next6Hours: z.number(),
    next24Hours: z.number(),
  }),
})

async function analyzeUHIDataWithAI(data: UHIAnalysisRequest): Promise<UHIAnalysisResponse> {
  console.log("[v0] Testing available AI providers...")

  const prompt = `
    Analyze the following Urban Heat Island (UHI) data and provide professional recommendations:
    
    Location: ${data.location.lat}, ${data.location.lng}
    Temperature: ${data.temperature}°C
    Humidity: ${data.humidity}%
    Vegetation Coverage: ${data.vegetation}%
    Building Density: ${data.buildingDensity}%
    Wind Speed: ${data.windSpeed} m/s
    
    Please provide:
    1. Heat intensity score (0-10 scale)
    2. Risk level assessment
    3. Top 3 mitigation strategies with realistic cost estimates
    4. Temperature predictions for next hour, 6 hours, and 24 hours
    
    Focus on evidence-based urban planning solutions like green infrastructure, reflective surfaces, and urban design modifications.
  `

  // Try Groq first (FREE)
  if (process.env.GROQ_API_KEY) {
    try {
      const { createGroq } = await import("@ai-sdk/groq")
      const groq = createGroq({ apiKey: process.env.GROQ_API_KEY })

      const { text } = await generateText({
        model: groq("llama-3.1-8b-instant"),
        prompt: `${prompt}

Please respond with a valid JSON object in this exact format:
{
  "heatIntensity": number (0-10),
  "riskLevel": "low" | "moderate" | "high" | "extreme",
  "recommendations": [
    {
      "strategy": "strategy name",
      "priority": "high" | "medium" | "low",
      "effectiveness": number (0-100),
      "description": "detailed description",
      "estimatedCost": "cost range",
      "timeframe": "time estimate"
    }
  ],
  "predictions": {
    "nextHour": number,
    "next6Hours": number,
    "next24Hours": number
  }
}`,
      })

      // Parse the JSON response
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsedResult = JSON.parse(jsonMatch[0])
        console.log("[v0] AI analysis successful with Groq (FREE)")
        return { ...parsedResult, usingFallback: false }
      }
    } catch (error: any) {
      console.log("[v0] Groq failed:", error.message)
    }
  }

  // Try Google Gemini (FREE)
  if (process.env.GOOGLE_API_KEY) {
    try {
      const { createGoogleGenerativeAI } = await import("@ai-sdk/google")
      const google = createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_API_KEY })

      const { object } = await generateObject({
        model: google("gemini-1.5-flash"),
        schema: analysisSchema,
        prompt,
      })

      console.log("[v0] AI analysis successful with Google Gemini (FREE)")
      return { ...object, usingFallback: false }
    } catch (error: any) {
      console.log("[v0] Gemini failed:", error.message)
    }
  }

  // Try OpenAI (PAID)
  if (process.env.OPENAI_API_KEY) {
    try {
      const { openai } = await import("@ai-sdk/openai")

      const { object } = await generateObject({
        model: openai("gpt-4o-mini"),
        schema: analysisSchema,
        prompt,
      })

      console.log("[v0] AI analysis successful with OpenAI (PAID)")
      return { ...object, usingFallback: false }
    } catch (error: any) {
      console.log("[v0] OpenAI failed:", error.message)
    }
  }

  console.log("[v0] All AI providers failed, using intelligent fallback analysis")
  const fallbackResult = fallbackAnalysis(data)
  return { ...fallbackResult, usingFallback: true }
}

// Fallback analysis function
function fallbackAnalysis(data: UHIAnalysisRequest): UHIAnalysisResponse {
  // Calculate heat intensity based on multiple factors
  const tempFactor = (data.temperature - 20) / 20 // Normalized temperature impact
  const humidityFactor = data.humidity / 100
  const vegetationFactor = (100 - data.vegetation) / 100 // Less vegetation = more heat
  const densityFactor = data.buildingDensity / 100
  const windFactor = Math.max(0, (20 - data.windSpeed) / 20) // Less wind = more heat

  const heatIntensity = Math.min(
    10,
    Math.max(
      0,
      (tempFactor * 3 + vegetationFactor * 2.5 + densityFactor * 2 + windFactor * 1.5 + humidityFactor * 1) * 2,
    ),
  )

  const riskLevel =
    heatIntensity >= 8 ? "extreme" : heatIntensity >= 6 ? "high" : heatIntensity >= 4 ? "moderate" : "low"

  // Generate AI recommendations based on analysis
  const recommendations = [
    {
      strategy: "Green Roof Implementation",
      priority: heatIntensity > 7 ? "high" : ("medium" as "high" | "medium" | "low"),
      effectiveness: Math.min(95, 70 + heatIntensity * 3),
      description: "Install vegetation on building rooftops to reduce surface temperatures and improve insulation.",
      estimatedCost: "$15,000 - $25,000 per building",
      timeframe: "6-12 months",
    },
    {
      strategy: "Urban Tree Canopy Expansion",
      priority: data.vegetation < 30 ? "high" : ("medium" as "high" | "medium" | "low"),
      effectiveness: Math.min(90, 60 + (100 - data.vegetation) * 0.5),
      description: "Strategic tree planting to increase shade coverage and evapotranspiration cooling.",
      estimatedCost: "$500 - $2,000 per tree",
      timeframe: "3-6 months",
    },
    {
      strategy: "Reflective Surface Coating",
      priority: data.buildingDensity > 70 ? "high" : ("medium" as "high" | "medium" | "low"),
      effectiveness: Math.min(85, 50 + data.buildingDensity * 0.4),
      description: "Apply high-albedo materials to roads and buildings to reflect solar radiation.",
      estimatedCost: "$3 - $7 per square meter",
      timeframe: "2-4 months",
    },
  ]

  // Predict future heat intensity
  const predictions = {
    nextHour: Math.max(0, heatIntensity + (Math.random() - 0.5) * 0.5),
    next6Hours: Math.max(0, heatIntensity + (Math.random() - 0.5) * 1.2),
    next24Hours: Math.max(0, heatIntensity + (Math.random() - 0.5) * 2.0),
  }

  return {
    heatIntensity: Math.round(heatIntensity * 10) / 10,
    riskLevel,
    recommendations: recommendations.sort((a, b) => b.effectiveness - a.effectiveness),
    predictions,
  }
}

export async function POST(request: NextRequest) {
  try {
    const data: UHIAnalysisRequest = await request.json()

    // Validate input data
    if (!data.temperature || !data.humidity || !data.vegetation || !data.buildingDensity) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 })
    }

    // Simulate AI processing time
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const analysis = await analyzeUHIDataWithAI(data)

    return NextResponse.json(analysis)
  } catch (error) {
    console.error("UHI Analysis Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
