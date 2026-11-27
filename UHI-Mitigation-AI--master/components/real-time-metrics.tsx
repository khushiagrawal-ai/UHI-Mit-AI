"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Thermometer, Wind, Droplets, Sun, Activity, TrendingUp, TrendingDown, RefreshCw } from "lucide-react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"

interface RealTimeMetricsProps {
  location?: any
}

interface WeatherData {
  temperature: number
  humidity: number
  windSpeed: number
  uvIndex: number
  aqi: number
  description: string
}

export function RealTimeMetrics({ location }: RealTimeMetricsProps) {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchWeatherData = async () => {
    if (!location?.coordinates) return

    setLoading(true)
    try {
      const response = await fetch("/api/weather", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coordinates: location.coordinates }),
      })

      if (response.ok) {
        const data = await response.json()
        setWeatherData(data)
        setLastUpdated(new Date())
        console.log("[v0] Real weather data fetched:", data)
      }
    } catch (error) {
      console.error("[v0] Failed to fetch weather data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWeatherData()
  }, [location])

  const metrics = weatherData
    ? [
        {
          title: "Current Temperature",
          value: `${weatherData.temperature}°C`,
          change: "+0.5°C",
          trend: "up" as const,
          icon: Thermometer,
          progress: Math.min(100, (weatherData.temperature / 45) * 100),
          status: weatherData.temperature > 35 ? "danger" : weatherData.temperature > 30 ? "warning" : "normal",
        },
        {
          title: "Wind Speed",
          value: `${weatherData.windSpeed} m/s`,
          change: "-0.2 m/s",
          trend: "down" as const,
          icon: Wind,
          progress: Math.min(100, (weatherData.windSpeed / 20) * 100),
          status: "normal",
        },
        {
          title: "Humidity",
          value: `${weatherData.humidity}%`,
          change: "+2%",
          trend: "up" as const,
          icon: Droplets,
          progress: weatherData.humidity,
          status: weatherData.humidity > 80 ? "warning" : "normal",
        },
        {
          title: "UV Index",
          value: weatherData.uvIndex.toFixed(1),
          change: "+0.3",
          trend: "up" as const,
          icon: Sun,
          progress: Math.min(100, (weatherData.uvIndex / 12) * 100),
          status: weatherData.uvIndex > 8 ? "danger" : weatherData.uvIndex > 6 ? "warning" : "normal",
        },
        {
          title: "Air Quality",
          value: `${Math.round(weatherData.aqi)} AQI`,
          change: "+5 AQI",
          trend: "up" as const,
          icon: Activity,
          progress: Math.min(100, (weatherData.aqi / 300) * 100),
          status: weatherData.aqi > 150 ? "danger" : weatherData.aqi > 100 ? "warning" : "normal",
        },
      ]
    : [
        // Fallback static data when no location is selected
        {
          title: "Current Temperature",
          value: "-- °C",
          change: "--",
          trend: "up" as const,
          icon: Thermometer,
          progress: 0,
          status: "normal",
        },
        {
          title: "Wind Speed",
          value: "-- m/s",
          change: "--",
          trend: "down" as const,
          icon: Wind,
          progress: 0,
          status: "normal",
        },
        {
          title: "Humidity",
          value: "--%",
          change: "--",
          trend: "up" as const,
          icon: Droplets,
          progress: 0,
          status: "normal",
        },
        {
          title: "UV Index",
          value: "--",
          change: "--",
          trend: "up" as const,
          icon: Sun,
          progress: 0,
          status: "normal",
        },
        {
          title: "Air Quality",
          value: "-- AQI",
          change: "--",
          trend: "up" as const,
          icon: Activity,
          progress: 0,
          status: "normal",
        },
      ]

  const calculateUHIRisk = () => {
    if (!weatherData) return { level: "UNKNOWN", variant: "secondary" as const }

    const tempRisk = weatherData.temperature > 35 ? 3 : weatherData.temperature > 30 ? 2 : 1
    const humidityRisk = weatherData.humidity > 80 ? 2 : weatherData.humidity > 60 ? 1 : 0
    const windRisk = weatherData.windSpeed < 2 ? 2 : weatherData.windSpeed < 5 ? 1 : 0
    const uvRisk = weatherData.uvIndex > 8 ? 2 : weatherData.uvIndex > 6 ? 1 : 0

    const totalRisk = tempRisk + humidityRisk + windRisk + uvRisk

    if (totalRisk >= 7) return { level: "EXTREME RISK", variant: "destructive" as const }
    if (totalRisk >= 5) return { level: "HIGH RISK", variant: "destructive" as const }
    if (totalRisk >= 3) return { level: "MODERATE RISK", variant: "default" as const }
    return { level: "LOW RISK", variant: "secondary" as const }
  }

  const riskAssessment = calculateUHIRisk()

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-balance">Real-Time Environmental Metrics</CardTitle>
            <CardDescription>
              {location ? `Live data for ${location.location}` : "Select a location to view live environmental data"}
              {lastUpdated && (
                <span className="block text-xs text-muted-foreground mt-1">
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fetchWeatherData} disabled={loading || !location}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map((metric, index) => (
            <div key={index} className="border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <metric.icon className="h-4 w-4 text-accent" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">{metric.title}</span>
                </div>
                <Badge
                  variant={
                    metric.status === "danger" ? "destructive" : metric.status === "warning" ? "default" : "secondary"
                  }
                >
                  {metric.status}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{metric.value}</span>
                  <div className="flex items-center space-x-1">
                    {metric.trend === "up" ? (
                      <TrendingUp className="h-4 w-4 text-red-600" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-green-600" />
                    )}
                    <span
                      className={`text-sm font-medium ${metric.trend === "up" ? "text-red-600" : "text-green-600"}`}
                    >
                      {metric.change}
                    </span>
                  </div>
                </div>
                <Progress value={metric.progress} className="h-2" />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 p-4 bg-muted rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Overall UHI Risk Level</h3>
              <p className="text-sm text-muted-foreground">
                {weatherData ? "Based on current environmental conditions" : "Select a location to assess UHI risk"}
              </p>
            </div>
            <Badge variant={riskAssessment.variant} className="text-lg px-4 py-2">
              {riskAssessment.level}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
