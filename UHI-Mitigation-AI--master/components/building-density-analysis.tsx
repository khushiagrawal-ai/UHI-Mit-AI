"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from "recharts"

const densityData = [
  { district: "Downtown", buildings: 245, avgHeight: 28, heatContribution: 8.2 },
  { district: "Midtown", buildings: 189, avgHeight: 22, heatContribution: 7.1 },
  { district: "Uptown", buildings: 156, avgHeight: 18, heatContribution: 5.8 },
  { district: "Waterfront", buildings: 98, avgHeight: 15, heatContribution: 4.2 },
  { district: "Suburbs", buildings: 67, avgHeight: 8, heatContribution: 2.9 },
  { district: "Industrial", buildings: 134, avgHeight: 12, heatContribution: 6.4 },
]

const chartConfig = {
  buildings: {
    label: "Building Count",
    color: "hsl(var(--chart-1))",
  },
  heatContribution: {
    label: "Heat Contribution",
    color: "hsl(var(--chart-2))",
  },
}

export function BuildingDensityAnalysis() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Building Density Impact</CardTitle>
        <CardDescription>Correlation between urban development and heat island intensity</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={densityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="district" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar yAxisId="left" dataKey="buildings" fill="var(--color-buildings)" />
              <Bar yAxisId="right" dataKey="heatContribution" fill="var(--color-heatContribution)" />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Highest density district:</span>
            <span className="font-medium">Downtown (245 buildings)</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Greatest heat contribution:</span>
            <span className="font-medium">Downtown (8.2 heat index)</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Correlation coefficient:</span>
            <span className="font-medium text-chart-2">0.89 (Strong positive)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
