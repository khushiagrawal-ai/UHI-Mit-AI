"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Leaf, Building, Droplets, Sun, TrendingUp, AlertCircle, RefreshCw } from "lucide-react"
import { useState, useEffect } from "react"

interface MitigationStrategiesProps {
  dataset?: any
  location?: any
}

interface Strategy {
  id: number
  title: string
  description: string
  impact: "High" | "Medium" | "Low"
  cost: "High" | "Medium" | "Low"
  timeframe: string
  icon: any
  effectiveness: number
  priority: "high" | "medium" | "low"
  estimatedCost: string
  locationSpecific?: boolean
}

const defaultStrategies: Strategy[] = [
  {
    id: 1,
    title: "Green Roof Implementation",
    description: "Install vegetation on building rooftops to reduce surface temperatures and improve insulation.",
    impact: "High",
    cost: "Medium",
    timeframe: "6-12 months",
    icon: Leaf,
    effectiveness: 85,
    priority: "high",
    estimatedCost: "$15,000 - $25,000 per building",
  },
  {
    id: 2,
    title: "Reflective Surface Coating",
    description: "Apply high-albedo materials to roads and buildings to reflect solar radiation.",
    impact: "Medium",
    cost: "Low",
    timeframe: "2-4 months",
    icon: Sun,
    effectiveness: 72,
    priority: "medium",
    estimatedCost: "$3 - $7 per square meter",
  },
  {
    id: 3,
    title: "Urban Tree Canopy Expansion",
    description: "Strategic tree planting to increase shade coverage and evapotranspiration cooling.",
    impact: "High",
    cost: "Medium",
    timeframe: "3-6 months",
    icon: Building,
    effectiveness: 78,
    priority: "high",
    estimatedCost: "$500 - $2,000 per tree",
  },
  {
    id: 4,
    title: "Water Feature Integration",
    description: "Add fountains, ponds, and water walls to leverage evaporative cooling effects.",
    impact: "Medium",
    cost: "High",
    timeframe: "8-15 months",
    icon: Droplets,
    effectiveness: 65,
    priority: "low",
    estimatedCost: "$10,000 - $50,000 per feature",
  },
]

const getIconComponent = (iconName: string) => {
  const iconMap: { [key: string]: any } = {
    Leaf,
    Sun,
    Building,
    Droplets,
    TrendingUp,
    AlertCircle,
  }
  return iconMap[iconName] || AlertCircle
}

export function MitigationStrategies({ dataset, location }: MitigationStrategiesProps) {
  const [strategies, setStrategies] = useState<Strategy[]>(defaultStrategies)
  const [loading, setLoading] = useState(false)
  const [aiGenerated, setAiGenerated] = useState(false)

  const fetchPersonalizedStrategies = async () => {
    if (!location && !dataset) return

    setLoading(true)
    try {
      const response = await fetch("/api/mitigation-strategies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: location,
          dataset: dataset?.metadata || null,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.strategies) {
          const processedStrategies = data.strategies.map((strategy: any) => ({
            ...strategy,
            icon: getIconComponent(strategy.icon),
          }))
          setStrategies(processedStrategies)
          setAiGenerated(true)
          console.log("[v0] Personalized mitigation strategies loaded:", processedStrategies)
        }
      }
    } catch (error) {
      console.error("[v0] Failed to fetch personalized strategies:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPersonalizedStrategies()
  }, [location, dataset])

  if (!location && !dataset) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">AI-Recommended Mitigation Strategies</CardTitle>
          <CardDescription>
            Upload a dataset or search for a location to get personalized mitigation recommendations
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-[300px] text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Data Available</h3>
          <p className="text-muted-foreground mb-4">
            Upload a dataset or search for a location to view personalized mitigation strategies
          </p>
        </CardContent>
      </Card>
    )
  }

  const getDataSourceInfo = () => {
    if (dataset?.data && location) {
      return `${location.location} + Dataset Analysis`
    } else if (dataset?.data) {
      return "Dataset-Based Recommendations"
    } else if (location) {
      return `${location.location} Climate Analysis`
    }
    return "General Recommendations"
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-balance">AI-Recommended Mitigation Strategies</CardTitle>
            <CardDescription>
              {aiGenerated
                ? `Personalized recommendations for ${getDataSourceInfo()}`
                : "Data-driven recommendations for reducing urban heat island effects"}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {aiGenerated && <Badge variant="secondary">AI Generated</Badge>}
            <Button
              variant="outline"
              size="sm"
              onClick={fetchPersonalizedStrategies}
              disabled={loading || (!location && !dataset)}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {strategies.map((strategy) => (
            <div key={strategy.id} className="border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <strategy.icon className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{strategy.title}</h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge
                        variant={
                          strategy.impact === "High"
                            ? "default"
                            : strategy.impact === "Medium"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {strategy.impact} Impact
                      </Badge>
                      <Badge variant="outline">{strategy.cost} Cost</Badge>
                      {strategy.locationSpecific && <Badge variant="secondary">Location-Specific</Badge>}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="h-4 w-4 text-chart-3" />
                    <span className="text-sm font-medium text-chart-3">{strategy.effectiveness}%</span>
                  </div>
                  <div className="text-xs text-muted-foreground">Effectiveness</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-pretty">{strategy.description}</p>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">Timeline: {strategy.timeframe}</div>
                  {strategy.estimatedCost && (
                    <div className="text-xs text-muted-foreground">Cost: {strategy.estimatedCost}</div>
                  )}
                </div>
                <Button size="sm" variant="outline">
                  View Details
                </Button>
              </div>
            </div>
          ))}
        </div>

        {aiGenerated && (
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Personalized Analysis</h3>
                <p className="text-sm text-muted-foreground">
                  These strategies are tailored based on {getDataSourceInfo().toLowerCase()}
                </p>
              </div>
              <Badge variant="secondary">{strategies.filter((s) => s.priority === "high").length} High Priority</Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
