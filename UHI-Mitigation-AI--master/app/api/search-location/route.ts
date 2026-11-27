import { type NextRequest, NextResponse } from "next/server"
import { groq } from "@ai-sdk/groq"
import { google } from "@ai-sdk/google"
import { generateText } from "ai"

interface LocationSearchResult {
  location: string
  coordinates?: { lat: number; lng: number }
  climate_zone: string
  urban_characteristics: string[]
  uhi_risk_factors: string[]
  suggested_datasets: string[]
  mitigation_priorities: string[]
}

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json()

    if (!query) {
      return NextResponse.json({ error: "Search query is required" }, { status: 400 })
    }

    console.log("[v0] Processing location search for:", query)

    // Try different AI providers in order
    let result: string | null = null
    let provider = "none"

    // Try Groq first (free)
    if (process.env.GROQ_API_KEY) {
      try {
        console.log("[v0] Trying Groq for location search...")
        const response = await generateText({
          model: groq("llama-3.1-8b-instant"),
          prompt: `Analyze the location "${query}" for urban heat island analysis. Provide a JSON response with the following structure:

{
  "location": "exact location name",
  "coordinates": {"lat": latitude, "lng": longitude},
  "climate_zone": "climate classification",
  "urban_characteristics": ["characteristic1", "characteristic2", "characteristic3"],
  "uhi_risk_factors": ["risk1", "risk2", "risk3"],
  "suggested_datasets": ["dataset1", "dataset2", "dataset3"],
  "mitigation_priorities": ["priority1", "priority2", "priority3"]
}

Be specific and practical. Consider population density, green spaces, climate patterns, and local geography.`,
        })
        result = response.text
        provider = "Groq"
      } catch (error) {
        console.log("[v0] Groq failed for location search:", error)
      }
    }

    // Try Google Gemini as fallback
    if (!result && process.env.GOOGLE_API_KEY) {
      try {
        console.log("[v0] Trying Google Gemini for location search...")
        const response = await generateText({
          model: google("gemini-1.5-flash"),
          prompt: `Analyze "${query}" for urban heat island analysis. Return JSON with location, climate_zone, urban_characteristics (array), uhi_risk_factors (array), suggested_datasets (array), mitigation_priorities (array).`,
        })
        result = response.text
        provider = "Gemini"
      } catch (error) {
        console.log("[v0] Gemini failed for location search:", error)
      }
    }

    if (result) {
      try {
        // Extract JSON from the response
        const jsonMatch = result.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const parsedResult = JSON.parse(jsonMatch[0])
          console.log(`[v0] Location analysis completed using ${provider}`)

          return NextResponse.json({
            success: true,
            data: parsedResult,
            provider: provider,
          })
        }
      } catch (parseError) {
        console.log("[v0] Failed to parse AI response, using fallback")
      }
    }

    console.log("[v0] Using enhanced fallback analysis for location search")
    const fallbackData: LocationSearchResult = {
      location: query,
      coordinates: getApproximateCoordinates(query),
      climate_zone: getClimateZone(query),
      urban_characteristics: [
        "Mixed residential and commercial development",
        "Moderate to high building density",
        "Limited urban green spaces",
        "Extensive paved surfaces and infrastructure",
      ],
      uhi_risk_factors: [
        "High building density reducing air circulation",
        "Limited vegetation coverage",
        "Heat-absorbing concrete and asphalt surfaces",
        "Reduced evapotranspiration from lack of green spaces",
      ],
      suggested_datasets: [
        "Land surface temperature measurements",
        "Building density and height maps",
        "Vegetation coverage indices (NDVI)",
        "Traffic volume and energy consumption data",
      ],
      mitigation_priorities: [
        "Increase urban tree canopy coverage",
        "Implement green roof and wall systems",
        "Create cool pavement and roofing materials",
        "Develop urban parks and green corridors",
      ],
    }

    return NextResponse.json({
      success: true,
      data: fallbackData,
      provider: "Fallback Analysis",
    })
  } catch (error: any) {
    console.error("[v0] Location search error:", error)
    return NextResponse.json({ error: "Location search failed" }, { status: 500 })
  }
}

function getApproximateCoordinates(location: string): { lat: number; lng: number } | undefined {
  const locationMap: { [key: string]: { lat: number; lng: number } } = {
    pune: { lat: 18.5204, lng: 73.8567 },
    mumbai: { lat: 19.076, lng: 72.8777 },
    delhi: { lat: 28.7041, lng: 77.1025 },
    bangalore: { lat: 12.9716, lng: 77.5946 },
    chennai: { lat: 13.0827, lng: 80.2707 },
    hyderabad: { lat: 17.385, lng: 78.4867 },
    kolkata: { lat: 22.5726, lng: 88.3639 },
    ahmedabad: { lat: 23.0225, lng: 72.5714 },
    "new york": { lat: 40.7128, lng: -74.006 },
    london: { lat: 51.5074, lng: -0.1278 },
    tokyo: { lat: 35.6762, lng: 139.6503 },
    singapore: { lat: 1.3521, lng: 103.8198 },
  }

  const key = location.toLowerCase()
  return locationMap[key]
}

function getClimateZone(location: string): string {
  const tropical = ["mumbai", "chennai", "kolkata", "singapore", "bangkok"]
  const temperate = ["pune", "bangalore", "new york", "london", "tokyo"]
  const arid = ["delhi", "ahmedabad", "phoenix", "dubai"]

  const key = location.toLowerCase()
  if (tropical.some((city) => key.includes(city))) return "tropical"
  if (arid.some((city) => key.includes(city))) return "arid"
  return "temperate"
}
