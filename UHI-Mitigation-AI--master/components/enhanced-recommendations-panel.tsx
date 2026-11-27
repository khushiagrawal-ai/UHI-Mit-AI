"use client"

import type React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Leaf, Building, Droplets, Sun, DollarSign, Clock, TrendingUp, Zap, Shield, Target } from "lucide-react"
import { useState } from "react"

interface MitigationStrategy {
  id: string
  title: string
  category: "vegetation" | "infrastructure" | "policy" | "technology"
  description: string
  effectiveness: number
  cost: {
    min: number
    max: number
    unit: string
  }
  timeframe: string
  priority: "high" | "medium" | "low"
  icon: React.ComponentType<{ className?: string }>
  benefits: string[]
  challenges: string[]
  requirements: string[]
  roi: number
  carbonReduction: number
  temperatureReduction: number
}

const strategies: MitigationStrategy[] = [
  {
    id: "green-roofs",
    title: "Green Roof Implementation",
    category: "vegetation",
    description:
      "Install vegetation layers on building rooftops to reduce surface temperatures, improve insulation, and manage stormwater runoff.",
    effectiveness: 85,
    cost: { min: 15000, max: 25000, unit: "per building" },
    timeframe: "6-12 months",
    priority: "high",
    icon: Leaf,
    benefits: [
      "Temperature reduction up to 5°C",
      "Energy savings 10-30%",
      "Stormwater management",
      "Air quality improvement",
    ],
    challenges: ["High initial investment", "Structural requirements", "Ongoing maintenance needs"],
    requirements: ["Structural assessment", "Irrigation system", "Maintenance plan", "Building permits"],
    roi: 15,
    carbonReduction: 2.5,
    temperatureReduction: 4.2,
  },
  {
    id: "cool-pavements",
    title: "Reflective Surface Coating",
    category: "infrastructure",
    description:
      "Apply high-albedo materials and reflective coatings to roads, sidewalks, and building surfaces to reflect solar radiation.",
    effectiveness: 72,
    cost: { min: 3, max: 7, unit: "per square meter" },
    timeframe: "2-4 months",
    priority: "high",
    icon: Sun,
    benefits: [
      "Surface temperature reduction",
      "Reduced cooling costs",
      "Extended pavement life",
      "Improved pedestrian comfort",
    ],
    challenges: ["Color limitations", "Durability concerns", "Maintenance requirements"],
    requirements: ["Surface preparation", "Weather conditions", "Traffic management", "Material sourcing"],
    roi: 25,
    carbonReduction: 1.8,
    temperatureReduction: 3.1,
  },
  {
    id: "urban-forestry",
    title: "Strategic Tree Planting",
    category: "vegetation",
    description:
      "Systematic planting and management of trees to maximize cooling through shade provision and evapotranspiration.",
    effectiveness: 78,
    cost: { min: 500, max: 2000, unit: "per tree" },
    timeframe: "3-6 months",
    priority: "medium",
    icon: Building,
    benefits: [
      "Natural cooling",
      "Air purification",
      "Carbon sequestration",
      "Aesthetic enhancement",
      "Property value increase",
    ],
    challenges: ["Space limitations", "Long-term maintenance", "Growth time", "Species selection"],
    requirements: ["Site analysis", "Species selection", "Irrigation planning", "Maintenance program"],
    roi: 20,
    carbonReduction: 3.2,
    temperatureReduction: 2.8,
  },
  {
    id: "water-features",
    title: "Evaporative Cooling Systems",
    category: "technology",
    description:
      "Integration of water features, fountains, and misting systems to leverage evaporative cooling effects in urban spaces.",
    effectiveness: 65,
    cost: { min: 10000, max: 50000, unit: "per installation" },
    timeframe: "4-8 months",
    priority: "medium",
    icon: Droplets,
    benefits: ["Immediate cooling effect", "Humidity regulation", "Aesthetic appeal", "Community gathering spaces"],
    challenges: ["Water consumption", "Maintenance requirements", "Seasonal limitations", "Energy costs"],
    requirements: ["Water supply", "Drainage system", "Electrical infrastructure", "Permits"],
    roi: 12,
    carbonReduction: 1.2,
    temperatureReduction: 2.5,
  },
]

export function EnhancedRecommendationsPanel() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [budgetRange, setBudgetRange] = useState<string>("all")
  const [timeframe, setTimeframe] = useState<string>("all")
  const [selectedStrategy, setSelectedStrategy] = useState<MitigationStrategy | null>(null)

  const filteredStrategies = strategies.filter((strategy) => {
    if (selectedCategory !== "all" && strategy.category !== selectedCategory) return false
    if (budgetRange !== "all") {
      const [min, max] = budgetRange.split("-").map(Number)
      if (strategy.cost.min > max || strategy.cost.max < min) return false
    }
    return true
  })

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "vegetation":
        return Leaf
      case "infrastructure":
        return Building
      case "technology":
        return Zap
      case "policy":
        return Shield
      default:
        return Target
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">AI-Powered Mitigation Recommendations</CardTitle>
        <CardDescription>
          Comprehensive strategies for reducing urban heat island effects with detailed analysis and implementation
          guidance
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="strategies" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="strategies">Strategies</TabsTrigger>
            <TabsTrigger value="comparison">Comparison</TabsTrigger>
            <TabsTrigger value="implementation">Implementation</TabsTrigger>
          </TabsList>

          <TabsContent value="strategies" className="space-y-6">
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="vegetation">Vegetation</SelectItem>
                    <SelectItem value="infrastructure">Infrastructure</SelectItem>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="policy">Policy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="budget">Budget Range</Label>
                <Select value={budgetRange} onValueChange={setBudgetRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Budgets</SelectItem>
                    <SelectItem value="0-5000">$0 - $5,000</SelectItem>
                    <SelectItem value="5000-20000">$5,000 - $20,000</SelectItem>
                    <SelectItem value="20000-50000">$20,000 - $50,000</SelectItem>
                    <SelectItem value="50000-999999">$50,000+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="timeframe">Timeframe</Label>
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Timeframes</SelectItem>
                    <SelectItem value="short">0-6 months</SelectItem>
                    <SelectItem value="medium">6-12 months</SelectItem>
                    <SelectItem value="long">12+ months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Strategy Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredStrategies.map((strategy) => (
                <div
                  key={strategy.id}
                  className="border border-border rounded-lg p-4 space-y-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedStrategy(strategy)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-accent/10 rounded-lg">
                        <strategy.icon className="h-5 w-5 text-accent" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{strategy.title}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant={strategy.priority === "high" ? "default" : "secondary"}>
                            {strategy.priority} priority
                          </Badge>
                          <Badge variant="outline">{strategy.category}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-chart-3">{strategy.effectiveness}%</div>
                      <div className="text-xs text-muted-foreground">Effectiveness</div>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground text-pretty">{strategy.description}</p>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="flex items-center space-x-1">
                        <DollarSign className="h-3 w-3" />
                        <span className="text-muted-foreground">Cost</span>
                      </div>
                      <div className="font-medium">
                        ${strategy.cost.min.toLocaleString()} - ${strategy.cost.max.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span className="text-muted-foreground">Timeline</span>
                      </div>
                      <div className="font-medium">{strategy.timeframe}</div>
                    </div>
                    <div>
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="h-3 w-3" />
                        <span className="text-muted-foreground">ROI</span>
                      </div>
                      <div className="font-medium">{strategy.roi}%</div>
                    </div>
                  </div>

                  <Progress value={strategy.effectiveness} className="h-2" />
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="comparison" className="space-y-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3">Strategy</th>
                    <th className="text-left p-3">Effectiveness</th>
                    <th className="text-left p-3">Cost Range</th>
                    <th className="text-left p-3">ROI</th>
                    <th className="text-left p-3">Temperature Reduction</th>
                    <th className="text-left p-3">Carbon Impact</th>
                  </tr>
                </thead>
                <tbody>
                  {strategies.map((strategy) => (
                    <tr key={strategy.id} className="border-b border-border hover:bg-muted/50">
                      <td className="p-3">
                        <div className="flex items-center space-x-2">
                          <strategy.icon className="h-4 w-4 text-accent" />
                          <span className="font-medium">{strategy.title}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center space-x-2">
                          <Progress value={strategy.effectiveness} className="w-16 h-2" />
                          <span>{strategy.effectiveness}%</span>
                        </div>
                      </td>
                      <td className="p-3">
                        ${strategy.cost.min.toLocaleString()} - ${strategy.cost.max.toLocaleString()}
                      </td>
                      <td className="p-3">{strategy.roi}%</td>
                      <td className="p-3">{strategy.temperatureReduction}°C</td>
                      <td className="p-3">{strategy.carbonReduction}t CO₂/year</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="implementation" className="space-y-6">
            {selectedStrategy ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold">{selectedStrategy.title} Implementation Plan</h3>
                  <Button>Generate Full Report</Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Benefits & Impact</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {selectedStrategy.benefits.map((benefit, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <div className="w-2 h-2 bg-chart-3 rounded-full mt-2 flex-shrink-0" />
                            <span className="text-sm">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Requirements</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {selectedStrategy.requirements.map((requirement, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <div className="w-2 h-2 bg-chart-1 rounded-full mt-2 flex-shrink-0" />
                            <span className="text-sm">{requirement}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Challenges & Mitigation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {selectedStrategy.challenges.map((challenge, index) => (
                        <div key={index} className="flex items-start space-x-3 p-3 bg-muted rounded-lg">
                          <Shield className="h-4 w-4 text-chart-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="font-medium text-sm">{challenge}</div>
                            <div className="text-xs text-muted-foreground mt-1">
                              Mitigation strategies and best practices available in full implementation guide.
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-chart-3">{selectedStrategy.temperatureReduction}°C</div>
                      <div className="text-sm text-muted-foreground">Temperature Reduction</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-chart-1">{selectedStrategy.carbonReduction}t</div>
                      <div className="text-sm text-muted-foreground">CO₂ Reduction/Year</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-chart-2">{selectedStrategy.roi}%</div>
                      <div className="text-sm text-muted-foreground">Expected ROI</div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Select a strategy from the Strategies tab to view implementation details
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
