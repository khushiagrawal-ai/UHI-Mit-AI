"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line } from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

const historicalData = [
  { year: "2019", avgTemp: 24.2, vegetation: 42, urbanDensity: 68 },
  { year: "2020", avgTemp: 24.8, vegetation: 41, urbanDensity: 70 },
  { year: "2021", avgTemp: 25.1, vegetation: 39, urbanDensity: 72 },
  { year: "2022", avgTemp: 25.7, vegetation: 38, urbanDensity: 74 },
  { year: "2023", avgTemp: 26.2, vegetation: 36, urbanDensity: 76 },
  { year: "2024", avgTemp: 26.8, vegetation: 35, urbanDensity: 78 },
]

const chartConfig = {
  avgTemp: {
    label: "Average Temperature (°C)",
    color: "hsl(var(--chart-1))",
  },
  vegetation: {
    label: "Vegetation Coverage (%)",
    color: "hsl(var(--chart-3))",
  },
  urbanDensity: {
    label: "Urban Density (%)",
    color: "hsl(var(--chart-2))",
  },
}

export function HistoricalTrends() {
  const [selectedMetric, setSelectedMetric] = useState("avgTemp")

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-balance">Historical Trends Analysis</CardTitle>
            <CardDescription>5-year comparison of temperature, vegetation, and urban development</CardDescription>
          </div>
          <Select value={selectedMetric} onValueChange={setSelectedMetric}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="avgTemp">Average Temperature</SelectItem>
              <SelectItem value="vegetation">Vegetation Coverage</SelectItem>
              <SelectItem value="urbanDensity">Urban Density</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey={selectedMetric}
                stroke={`var(--color-${selectedMetric})`}
                strokeWidth={3}
                dot={{ fill: `var(--color-${selectedMetric})`, strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="text-center">
            <div className="text-lg font-bold text-chart-1">+2.6°C</div>
            <div className="text-sm text-muted-foreground">Temperature Increase</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-chart-4">-7%</div>
            <div className="text-sm text-muted-foreground">Vegetation Loss</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-chart-2">+10%</div>
            <div className="text-sm text-muted-foreground">Urban Density</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
