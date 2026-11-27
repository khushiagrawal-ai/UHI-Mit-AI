import { type NextRequest, NextResponse } from "next/server"
import { WeatherService } from "@/lib/weather-service"

export async function POST(request: NextRequest) {
  try {
    const { coordinates } = await request.json()

    if (!coordinates || !coordinates.lat || !coordinates.lng) {
      return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 })
    }

    console.log("[v0] Fetching weather data for coordinates:", coordinates)

    const weatherData = await WeatherService.getCurrentWeather(coordinates)

    if (!weatherData) {
      return NextResponse.json({ error: "Failed to fetch weather data" }, { status: 500 })
    }

    console.log("[v0] Weather data fetched successfully:", weatherData)
    return NextResponse.json(weatherData)
  } catch (error) {
    console.error("[v0] Weather API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
