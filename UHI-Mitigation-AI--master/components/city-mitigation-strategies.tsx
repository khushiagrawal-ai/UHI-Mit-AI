"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  TreePine,
  Building2,
  Droplets,
  Wind,
  MapPin,
  TrendingDown,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  AlertTriangle,
} from "lucide-react"

interface CityMitigationStrategiesProps {
  location?: any
  dataset?: any
}

const getCitySpecificStrategies = (location: any, dataset: any) => {
  const cityName = location?.location || "Urban Area"
  const climateZone = location?.climate_zone || "temperate"
  const urbanCharacteristics = location?.urban_characteristics || []

  // Get temperature data from dataset if available
  const avgTemp = dataset?.data
    ? dataset.data.reduce((sum: number, entry: any) => sum + (Number.parseFloat(entry["Temperature (°C)"]) || 25), 0) /
      dataset.data.length
    : climateZone === "tropical"
      ? 28
      : climateZone === "arid"
        ? 32
        : 24

  const strategies = [
    {
      id: "green-infrastructure",
      title: "Green Infrastructure",
      icon: TreePine,
      priority: avgTemp > 30 ? "High" : avgTemp > 25 ? "Medium" : "Low",
      effectiveness: avgTemp > 30 ? 85 : avgTemp > 25 ? 70 : 60,
      cost: "$2.5M - $5M",
      timeline: "2-3 years",
      description: `Strategic tree planting and green corridors for ${cityName}`,
      interventions: [
        {
          name: "Urban Forest Expansion",
          impact: "3-5°C temperature reduction",
          coverage: "25% canopy increase",
          suitable: !urbanCharacteristics.includes("dense_urban"),
          details: "Plant 10,000 native trees in strategic locations to create cooling corridors",
        },
        {
          name: "Green Roofs Program",
          impact: "2-4°C building cooling",
          coverage: "500 buildings",
          suitable: true,
          details: "Incentivize green roof installation on commercial and residential buildings",
        },
        {
          name: "Vertical Gardens",
          impact: "1-2°C local cooling",
          coverage: "200 walls",
          suitable: urbanCharacteristics.includes("dense_urban"),
          details: "Install living walls on building facades in high-density areas",
        },
      ],
    },
    {
      id: "cool-surfaces",
      title: "Cool Surface Technologies",
      icon: Building2,
      priority: avgTemp > 28 ? "High" : "Medium",
      effectiveness: avgTemp > 28 ? 75 : 65,
      cost: "$1.5M - $3M",
      timeline: "1-2 years",
      description: `Reflective surfaces and cool pavements for ${cityName}`,
      interventions: [
        {
          name: "Cool Pavement Program",
          impact: "5-10°C surface reduction",
          coverage: "50km of roads",
          suitable: true,
          details: "Apply reflective coatings to major roads and parking areas",
        },
        {
          name: "White Roof Initiative",
          impact: "3-6°C roof cooling",
          coverage: "1,000 buildings",
          suitable: !climateZone.includes("cold"),
          details: "Convert dark roofs to reflective white surfaces",
        },
        {
          name: "Permeable Pavements",
          impact: "2-3°C cooling",
          coverage: "25km sidewalks",
          suitable: true,
          details: "Replace concrete with permeable materials for better heat dissipation",
        },
      ],
    },
    {
      id: "water-features",
      title: "Urban Water Systems",
      icon: Droplets,
      priority: climateZone === "arid" ? "High" : "Medium",
      effectiveness: climateZone === "arid" ? 80 : 60,
      cost: "$3M - $7M",
      timeline: "2-4 years",
      description: `Water-based cooling solutions for ${cityName}`,
      interventions: [
        {
          name: "Misting Systems",
          impact: "3-5°C immediate cooling",
          coverage: "50 public spaces",
          suitable: climateZone === "arid",
          details: "Install smart misting systems in parks and transit stops",
        },
        {
          name: "Urban Fountains",
          impact: "2-4°C area cooling",
          coverage: "20 locations",
          suitable: true,
          details: "Create decorative fountains that provide evaporative cooling",
        },
        {
          name: "Bioswales",
          impact: "1-3°C cooling",
          coverage: "100 installations",
          suitable: !urbanCharacteristics.includes("dense_urban"),
          details: "Natural water retention areas that cool through evaporation",
        },
      ],
    },
    {
      id: "smart-planning",
      title: "Smart Urban Planning",
      icon: Wind,
      priority: "High",
      effectiveness: 70,
      cost: "$500K - $2M",
      timeline: "1-3 years",
      description: `Optimized urban layout and ventilation for ${cityName}`,
      interventions: [
        {
          name: "Wind Corridor Design",
          impact: "2-4°C cooling",
          coverage: "City-wide",
          suitable: true,
          details: "Optimize building placement to enhance natural ventilation",
        },
        {
          name: "Shade Structure Program",
          impact: "5-8°C shade cooling",
          coverage: "200 structures",
          suitable: true,
          details: "Install shade sails and canopies in public spaces",
        },
        {
          name: "Building Orientation Guidelines",
          impact: "10-15% energy savings",
          coverage: "New developments",
          suitable: true,
          details: "Mandate optimal building orientation for natural cooling",
        },
      ],
    },
  ]

  return strategies.sort((a, b) => {
    const priorityOrder = { High: 3, Medium: 2, Low: 1 }
    return (
      priorityOrder[b.priority as keyof typeof priorityOrder] - priorityOrder[a.priority as keyof typeof priorityOrder]
    )
  })
}

export function CityMitigationStrategies({ location, dataset }: CityMitigationStrategiesProps) {
  const strategies = getCitySpecificStrategies(location, dataset)
  const cityName = location?.location || "Urban Area"
  const currentTemp = dataset?.data
    ? dataset.data[0]?.["Temperature (°C)"] || "N/A"
    : location?.climate_zone === "tropical"
      ? "28"
      : location?.climate_zone === "arid"
        ? "32"
        : "24"

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-balance flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {cityName} Mitigation Strategies
            </CardTitle>
            <CardDescription>
              Personalized cooling interventions based on local climate and urban characteristics
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-orange-600">{currentTemp}°C</div>
            <div className="text-sm text-muted-foreground">Current Temperature</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={strategies[0]?.id} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
            {strategies.map((strategy) => {
              const Icon = strategy.icon
              return (
                <TabsTrigger key={strategy.id} value={strategy.id} className="flex items-center gap-1">
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{strategy.title.split(" ")[0]}</span>
                </TabsTrigger>
              )
            })}
          </TabsList>

          {strategies.map((strategy) => {
            const Icon = strategy.icon
            return (
              <TabsContent key={strategy.id} value={strategy.id} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{strategy.title}</h3>
                      <p className="text-sm text-muted-foreground">{strategy.description}</p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      strategy.priority === "High"
                        ? "destructive"
                        : strategy.priority === "Medium"
                          ? "default"
                          : "secondary"
                    }
                  >
                    {strategy.priority} Priority
                  </Badge>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <TrendingDown className="h-5 w-5 mx-auto mb-1 text-green-600" />
                    <div className="text-sm font-medium">{strategy.effectiveness}%</div>
                    <div className="text-xs text-muted-foreground">Effectiveness</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <DollarSign className="h-5 w-5 mx-auto mb-1 text-blue-600" />
                    <div className="text-sm font-medium">{strategy.cost}</div>
                    <div className="text-xs text-muted-foreground">Investment</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <Clock className="h-5 w-5 mx-auto mb-1 text-orange-600" />
                    <div className="text-sm font-medium">{strategy.timeline}</div>
                    <div className="text-xs text-muted-foreground">Timeline</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <Users className="h-5 w-5 mx-auto mb-1 text-purple-600" />
                    <div className="text-sm font-medium">All Areas</div>
                    <div className="text-xs text-muted-foreground">Coverage</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Recommended Interventions</h4>
                  {strategy.interventions.map((intervention, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {intervention.suitable ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-yellow-600" />
                          )}
                          <h5 className="font-medium">{intervention.name}</h5>
                        </div>
                        <Badge variant={intervention.suitable ? "default" : "secondary"}>
                          {intervention.suitable ? "Recommended" : "Consider"}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground">{intervention.details}</p>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Expected Impact:</span>
                          <div className="font-medium text-green-600">{intervention.impact}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Coverage:</span>
                          <div className="font-medium">{intervention.coverage}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h5 className="font-medium text-blue-900 mb-2">Implementation Priority for {cityName}</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Climate Suitability</span>
                      <span className="font-medium">{strategy.effectiveness}%</span>
                    </div>
                    <Progress value={strategy.effectiveness} className="h-2" />
                    <p className="text-xs text-blue-700">
                      Based on local climate conditions, urban density, and existing infrastructure
                    </p>
                  </div>
                </div>
              </TabsContent>
            )
          })}
        </Tabs>
      </CardContent>
    </Card>
  )
}
