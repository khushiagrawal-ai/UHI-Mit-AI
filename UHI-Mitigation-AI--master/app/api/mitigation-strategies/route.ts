import { type NextRequest, NextResponse } from "next/server"
import { generateObject, generateText } from "ai"
import { z } from "zod"

interface MitigationRequest {
  location?: any
  dataset?: any
}

interface Strategy {
  id: number
  title: string
  description: string
  impact: "High" | "Medium" | "Low"
  cost: "High" | "Medium" | "Low"
  timeframe: string
  icon: string
  effectiveness: number
  priority: "high" | "medium" | "low"
  estimatedCost: string
  locationSpecific?: boolean
}

const strategySchema = z.object({
  strategies: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      description: z.string(),
      impact: z.enum(["High", "Medium", "Low"]),
      cost: z.enum(["High", "Medium", "Low"]),
      timeframe: z.string(),
      icon: z.string(),
      effectiveness: z.number().min(0).max(100),
      priority: z.enum(["high", "medium", "low"]),
      estimatedCost: z.string(),
      locationSpecific: z.boolean().optional(),
    }),
  ),
})

async function generatePersonalizedStrategies(data: MitigationRequest): Promise<{ strategies: Strategy[] } | null> {
  console.log("[v0] Generating personalized mitigation strategies...")

  const locationInfo = data.location
    ? `
    Location: ${data.location.location}
    Climate Zone: ${data.location.climate_zone}
    Urban Characteristics: ${data.location.urban_characteristics?.join(", ")}
    UHI Risk Factors: ${data.location.uhi_risk_factors?.join(", ")}
  `
    : ""

  const datasetInfo = data.dataset
    ? `
    Dataset Information: ${data.dataset.description || "Urban heat island dataset"}
    Data Points: ${data.dataset.totalRows || "Multiple"} entries
  `
    : ""

  const prompt = `
    Generate 4 personalized Urban Heat Island mitigation strategies based on:
    
    ${locationInfo}
    ${datasetInfo}
    
    Consider the specific climate, urban characteristics, and risk factors.
    Provide practical, evidence-based strategies with realistic cost estimates.
    
    Focus on strategies like:
    - Green infrastructure (roofs, walls, urban forests)
    - Reflective surfaces and cool materials
    - Water-based cooling systems
    - Urban planning modifications
    - Building design improvements
    
    Each strategy should be tailored to the location's specific needs and climate.
  `

  if (process.env.GROQ_API_KEY) {
    try {
      const { createGroq } = await import("@ai-sdk/groq")
      const groq = createGroq({ apiKey: process.env.GROQ_API_KEY })

      const { text } = await generateText({
        model: groq("llama-3.1-8b-instant"),
        prompt: `${prompt}

Please respond with a valid JSON object in this exact format:
{
  "strategies": [
    {
      "id": 1,
      "title": "Strategy Name",
      "description": "Detailed description",
      "impact": "High" | "Medium" | "Low",
      "cost": "High" | "Medium" | "Low", 
      "timeframe": "X-Y months",
      "icon": "Leaf" | "Sun" | "Building" | "Droplets",
      "effectiveness": number (0-100),
      "priority": "high" | "medium" | "low",
      "estimatedCost": "$X - $Y per unit",
      "locationSpecific": true
    }
  ]
}`,
      })

      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsedResult = JSON.parse(jsonMatch[0])
        console.log("[v0] Personalized strategies generated with Groq (FREE)")
        return parsedResult
      }
    } catch (error: any) {
      console.log("[v0] Groq failed for mitigation strategies:", error.message)
    }
  }

  if (process.env.GOOGLE_API_KEY) {
    try {
      const { createGoogleGenerativeAI } = await import("@ai-sdk/google")
      const google = createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_API_KEY })

      const { object } = await generateObject({
        model: google("gemini-1.5-flash"),
        schema: strategySchema,
        prompt,
      })

      console.log("[v0] Personalized strategies generated with Google Gemini (FREE)")
      return object
    } catch (error: any) {
      console.log("[v0] Gemini failed for mitigation strategies:", error.message)
    }
  }

  if (process.env.OPENAI_API_KEY) {
    try {
      const { openai } = await import("@ai-sdk/openai")

      const { object } = await generateObject({
        model: openai("gpt-4o-mini"),
        schema: strategySchema,
        prompt,
      })

      console.log("[v0] Personalized strategies generated with OpenAI (PAID)")
      return object
    } catch (error: any) {
      console.log("[v0] OpenAI failed for mitigation strategies:", error.message)
    }
  }

  console.log("[v0] All AI providers failed, using location-based fallback strategies")
  return generateLocationBasedStrategies(data)
}

function generateLocationBasedStrategies(data: MitigationRequest): { strategies: Strategy[] } {
  const baseStrategies: Strategy[] = [
    {
      id: 1,
      title: "Green Roof Implementation",
      description: "Install vegetation on building rooftops to reduce surface temperatures and improve insulation.",
      impact: "High",
      cost: "Medium",
      timeframe: "6-12 months",
      icon: "Leaf",
      effectiveness: 85,
      priority: "high",
      estimatedCost: "$15,000 - $25,000 per building",
      locationSpecific: true,
    },
    {
      id: 2,
      title: "Reflective Surface Coating",
      description: "Apply high-albedo materials to roads and buildings to reflect solar radiation.",
      impact: "Medium",
      cost: "Low",
      timeframe: "2-4 months",
      icon: "Sun",
      effectiveness: 72,
      priority: "medium",
      estimatedCost: "$3 - $7 per square meter",
      locationSpecific: true,
    },
    {
      id: 3,
      title: "Urban Tree Canopy Expansion",
      description: "Strategic tree planting to increase shade coverage and evapotranspiration cooling.",
      impact: "High",
      cost: "Medium",
      timeframe: "3-6 months",
      icon: "Building",
      effectiveness: 78,
      priority: "high",
      estimatedCost: "$500 - $2,000 per tree",
      locationSpecific: true,
    },
    {
      id: 4,
      title: "Water Feature Integration",
      description: "Add fountains, ponds, and water walls to leverage evaporative cooling effects.",
      impact: "Medium",
      cost: "High",
      timeframe: "8-15 months",
      icon: "Droplets",
      effectiveness: 65,
      priority: "low",
      estimatedCost: "$10,000 - $50,000 per feature",
      locationSpecific: true,
    },
  ]

  if (data.location?.climate_zone === "tropical") {
    baseStrategies[0].effectiveness = 90 // Green roofs more effective in tropical climates
    baseStrategies[2].priority = "high" // Trees crucial for tropical areas
    baseStrategies[3].effectiveness = 75 // Water features work well in hot climates
  } else if (data.location?.climate_zone === "arid") {
    baseStrategies[1].effectiveness = 85 // Reflective surfaces very effective in arid climates
    baseStrategies[1].priority = "high"
    baseStrategies[3].priority = "low" // Water features less practical in arid areas
  }

  return { strategies: baseStrategies }
}

export async function POST(request: NextRequest) {
  try {
    const data: MitigationRequest = await request.json()

    console.log("[v0] Processing mitigation strategies request for:", data.location?.location || "dataset analysis")

    const result = await generatePersonalizedStrategies(data)

    if (!result) {
      return NextResponse.json({ error: "Failed to generate strategies" }, { status: 500 })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Mitigation Strategy Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
