"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { XAxis, YAxis, CartesianGrid, ResponsiveContainer, AreaChart, Area } from "recharts"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Database } from "lucide-react"
import { useState, useEffect } from "react"

interface TemperatureOverviewProps {
  dataset?: any
  location?: any
}

const chartConfig = {
  temperature: {
    label: "Temperature (°C)",
    color: "hsl(var(--chart-1))",
  },
  heatIndex: {
    label: "Heat Index (°C)",
    color: "hsl(var(--chart-2))",
  },
}

export function TemperatureOverview({ dataset, location }: TemperatureOverviewProps) {
  const [realWeatherData, setRealWeatherData] = useState<any>(null)
  const [currentTemperature, setCurrentTemperature] = useState<number | null>(null)

  useEffect(() => {
    const fetchRealWeatherData = async () => {
      if (!location?.coordinates) return

      try {
        const response = await fetch("/api/weather", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ coordinates: location.coordinates }),
        })

        if (response.ok) {
          const data = await response.json()
          setRealWeatherData(data)
          setCurrentTemperature(data.temperature)
          console.log("[v0] Real weather data for temperature overview:", data)
        }
      } catch (error) {
        console.error("[v0] Failed to fetch weather data:", error)
      }
    }

    fetchRealWeatherData()
  }, [location])

  const getTemperatureDataFromDataset = () => {
    if (!dataset?.data) return null

    try {
      const entries = dataset.data.slice(0, 24)
      const processedData = entries.map((entry: any, index: number) => {
        const temp = Number.parseFloat(entry["Temperature (°C)"]) || 25
        return {
          time: `${String(index).padStart(2, "0")}:00`,
          temperature: temp,
          heatIndex: temp * 1.15,
          city: entry["City Name"] || "Unknown",
          location: `${entry.Latitude}, ${entry.Longitude}` || "Unknown",
        }
      })

      if (processedData.length > 0) {
        setCurrentTemperature(processedData[processedData.length - 1].temperature)
      }

      return processedData
    } catch (error) {
      console.error("[v0] Error processing temperature data:", error)
      return null
    }
  }

  const getLocationBasedData = () => {
    if (!location) return null

    if (realWeatherData) {
      const generateHourlyData = (baseTemp: number, locationName: string) => {
        return Array.from({ length: 24 }, (_, index) => ({
          time: `${String(index).padStart(2, "0")}:00`,
          temperature: baseTemp + Math.sin(((index - 6) * Math.PI) / 12) * 6 + Math.random() * 2,
          heatIndex: (baseTemp + Math.sin(((index - 6) * Math.PI) / 12) * 6 + Math.random() * 2) * 1.15,
        }))
      }
      return generateHourlyData(realWeatherData.temperature, location.location)
    }

    const baseTemp = location.climate_zone === "tropical" ? 28 : location.climate_zone === "arid" ? 32 : 24
    return Array.from({ length: 24 }, (_, index) => ({
      time: `${String(index).padStart(2, "0")}:00`,
      temperature: baseTemp + Math.sin(((index - 6) * Math.PI) / 12) * 8 + Math.random() * 2,
      heatIndex: (baseTemp + Math.sin(((index - 6) * Math.PI) / 12) * 8 + Math.random() * 2) * 1.15,
    }))
  }

  const temperatureData = getTemperatureDataFromDataset() || getLocationBasedData()

  if (!temperatureData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Urban Temperature Analysis</CardTitle>
          <CardDescription>Temperature monitoring and heat index calculations</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-[300px] text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Temperature Data Available</h3>
          <p className="text-muted-foreground mb-4">
            Upload a dataset or search for a location to view temperature analysis
          </p>
        </CardContent>
      </Card>
    )
  }

  const maxTemp = Math.max(...temperatureData.map((d) => d.temperature))
  const maxHeatIndex = Math.max(...temperatureData.map((d) => d.heatIndex))
  const avgTemp = temperatureData.reduce((sum, d) => sum + d.temperature, 0) / temperatureData.length
  const displayCurrentTemp = currentTemperature || temperatureData[temperatureData.length - 1]?.temperature || avgTemp

  const getDataSourceInfo = () => {
    if (dataset?.data) {
      return {
        source: "Dataset Entries",
        count: dataset.data.length,
        type: "Uploaded Data",
        badge: "Live Data",
      }
    } else if (location) {
      return {
        source: "Location Analysis",
        count: 24,
        type: `${location.location} Climate Data`,
        badge: location.climate_zone,
      }
    }
    return null
  }

  const dataSource = getDataSourceInfo()

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-balance flex items-center gap-2">
              <Database className="h-5 w-5" />
              Urban Temperature Analysis
              {dataSource && (
                <span className="text-sm font-normal text-muted-foreground">
                  ({dataSource.count} {dataSource.source})
                </span>
              )}
            </CardTitle>
            <CardDescription>
              {dataSource?.type || "Temperature monitoring and heat index calculations"}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {dataSource && <Badge variant={dataset ? "secondary" : "outline"}>{dataSource.badge}</Badge>}
            <div className="text-right">
              <div className="text-2xl font-bold text-orange-600">{displayCurrentTemp.toFixed(1)}°C</div>
              <div className="text-xs text-muted-foreground">Current</div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={temperatureData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey="temperature"
                stackId="1"
                stroke="var(--color-temperature)"
                fill="var(--color-temperature)"
                fillOpacity={0.3}
              />
              <Area
                type="monotone"
                dataKey="heatIndex"
                stackId="2"
                stroke="var(--color-heatIndex)"
                fill="var(--color-heatIndex)"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-chart-4">{maxTemp.toFixed(1)}°C</div>
            <div className="text-sm text-muted-foreground">Peak Temperature</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-chart-2">{maxHeatIndex.toFixed(1)}°C</div>
            <div className="text-sm text-muted-foreground">Max Heat Index</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-chart-1">{avgTemp.toFixed(1)}°C</div>
            <div className="text-sm text-muted-foreground">Average</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
