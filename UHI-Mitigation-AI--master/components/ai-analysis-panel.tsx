"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Loader2, Brain, TrendingUp, Satellite, Thermometer, TreePine } from "lucide-react"
import { useState } from "react"
import { aiService } from "@/lib/ai-service"

interface AIAnalysisResult {
  heatIntensity: number
  riskLevel: string
  recommendations: Array<{
    strategy: string
    priority: string
    effectiveness: number
    description: string
    estimatedCost: string
    timeframe: string
    carbonReduction: string
    energySavings: string
    healthBenefits: string
    equityScore: number
  }>
  predictions: {
    nextHour: number
    next6Hours: number
    next24Hours: number
    nextWeek: number
    nextMonth: number
  }
  dataSourceAnalysis: {
    satelliteImagery: {
      coverage: number
      resolution: string
      lastUpdated: string
      vegetationIndex: number
      surfaceTemperature: number
    }
    iotSensors: {
      activeCount: number
      dataQuality: number
      averageTemperature: number
      temperatureVariance: number
    }
    weatherData: {
      humidity: number
      windSpeed: number
      cloudCover: number
      uvIndex: number
    }
  }
  equityAnalysis: {
    vulnerablePopulations: number
    incomeDisparity: string
    accessToGreenSpace: number
    priorityZones: string[]
  }
}

interface AIAnalysisPanelProps {
  dataset?: any
  location?: any
}

export function AIAnalysisPanel({ dataset, location }: AIAnalysisPanelProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null)

  const runAIAnalysis = async () => {
    setIsAnalyzing(true)
    try {
      const mockData = {
        temperature: dataset?.data
          ? dataset.data.reduce(
              (sum: number, entry: any) => sum + (Number.parseFloat(entry["Temperature (°C)"]) || 25),
              0,
            ) / dataset.data.length
          : location?.climate_zone === "tropical"
            ? 34.2
            : location?.climate_zone === "arid"
              ? 38.5
              : 28.4,
        humidity: 68,
        vegetation: location?.urban_characteristics?.includes("high_vegetation") ? 45 : 35,
        buildingDensity: location?.urban_characteristics?.includes("dense_urban") ? 85 : 65,
        windSpeed: 12.3,
        location: location?.coordinates || { lat: 40.7589, lng: -73.9851 },
        satelliteData: {
          ndvi: 0.35, // Normalized Difference Vegetation Index
          lst: 32.1, // Land Surface Temperature
          albedo: 0.15,
        },
        iotSensors: Array.from({ length: 24 }, (_, i) => ({
          id: `sensor_${i + 1}`,
          temperature: 25 + Math.random() * 15,
          humidity: 40 + Math.random() * 40,
          timestamp: new Date(Date.now() - i * 3600000).toISOString(),
        })),
      }

      const result = await aiService.analyzeUHI(mockData)
      setAnalysis(result)
    } catch (error) {
      console.error("Analysis failed:", error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-accent" />
              <span className="text-balance">AI-Powered UHI Analysis & Prediction</span>
            </CardTitle>
            <CardDescription>
              Multi-source analysis using satellite imagery, IoT sensors, and weather data for equitable urban cooling
            </CardDescription>
          </div>
          <Button onClick={runAIAnalysis} disabled={isAnalyzing}>
            {isAnalyzing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Run AI Analysis"
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {analysis ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Satellite className="h-8 w-8 text-blue-500" />
                <div>
                  <div className="font-semibold">Satellite Data</div>
                  <div className="text-sm text-muted-foreground">
                    {analysis.dataSourceAnalysis.satelliteImagery.resolution} •
                    {analysis.dataSourceAnalysis.satelliteImagery.coverage}% coverage
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Thermometer className="h-8 w-8 text-orange-500" />
                <div>
                  <div className="font-semibold">IoT Sensors</div>
                  <div className="text-sm text-muted-foreground">
                    {analysis.dataSourceAnalysis.iotSensors.activeCount} active •
                    {analysis.dataSourceAnalysis.iotSensors.dataQuality}% quality
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <TreePine className="h-8 w-8 text-green-500" />
                <div>
                  <div className="font-semibold">Weather Data</div>
                  <div className="text-sm text-muted-foreground">
                    {analysis.dataSourceAnalysis.weatherData.humidity}% humidity •
                    {analysis.dataSourceAnalysis.weatherData.windSpeed} km/h wind
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Assessment */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-chart-2">{analysis.heatIntensity}</div>
                <div className="text-sm text-muted-foreground">Heat Intensity Index</div>
              </div>
              <div className="text-center">
                <Badge
                  variant={
                    analysis.riskLevel === "extreme"
                      ? "destructive"
                      : analysis.riskLevel === "high"
                        ? "default"
                        : "secondary"
                  }
                  className="text-lg px-4 py-2"
                >
                  {analysis.riskLevel.toUpperCase()}
                </Badge>
                <div className="text-sm text-muted-foreground mt-1">Risk Level</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-chart-1">{analysis.recommendations.length}</div>
                <div className="text-sm text-muted-foreground">AI Recommendations</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{analysis.equityAnalysis.accessToGreenSpace}%</div>
                <div className="text-sm text-muted-foreground">Green Space Access</div>
              </div>
            </div>

            <div className="border border-border rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center">
                <TrendingUp className="mr-2 h-4 w-4" />
                Heat Intensity Predictions & Trends
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div>
                  <div className="text-lg font-bold">{analysis.predictions.nextHour.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground">Next Hour</div>
                </div>
                <div>
                  <div className="text-lg font-bold">{analysis.predictions.next6Hours.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground">Next 6 Hours</div>
                </div>
                <div>
                  <div className="text-lg font-bold">{analysis.predictions.next24Hours.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground">Next 24 Hours</div>
                </div>
                <div>
                  <div className="text-lg font-bold">{analysis.predictions.nextWeek.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground">Next Week</div>
                </div>
                <div>
                  <div className="text-lg font-bold">{analysis.predictions.nextMonth.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground">Next Month</div>
                </div>
              </div>
            </div>

            <div className="border border-border rounded-lg p-4 bg-blue-50/50">
              <h3 className="font-semibold mb-3">Equity & Social Justice Analysis</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {analysis.equityAnalysis.vulnerablePopulations}%
                  </div>
                  <div className="text-sm text-muted-foreground">Vulnerable Populations</div>
                </div>
                <div>
                  <div className="text-lg font-bold">{analysis.equityAnalysis.incomeDisparity}</div>
                  <div className="text-sm text-muted-foreground">Income Disparity Level</div>
                </div>
                <div>
                  <div className="text-lg font-bold">{analysis.equityAnalysis.priorityZones.length}</div>
                  <div className="text-sm text-muted-foreground">Priority Zones Identified</div>
                </div>
              </div>
              <div className="mt-3">
                <div className="text-sm font-medium mb-2">Priority Intervention Zones:</div>
                <div className="flex flex-wrap gap-2">
                  {analysis.equityAnalysis.priorityZones.map((zone, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {zone}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold">Targeted Intervention Strategies</h3>
              {analysis.recommendations.slice(0, 4).map((rec, index) => (
                <div key={index} className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-lg">{rec.strategy}</h4>
                    <div className="flex items-center space-x-2">
                      <Badge variant={rec.priority === "high" ? "default" : "secondary"}>{rec.priority}</Badge>
                      <span className="text-sm text-chart-3">{rec.effectiveness}% effective</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div>
                      <div className="text-xs text-muted-foreground">Cost</div>
                      <div className="font-medium">{rec.estimatedCost}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Timeline</div>
                      <div className="font-medium">{rec.timeframe}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Carbon Reduction</div>
                      <div className="font-medium text-green-600">{rec.carbonReduction}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Energy Savings</div>
                      <div className="font-medium text-blue-600">{rec.energySavings}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Effectiveness</span>
                      <span>{rec.effectiveness}%</span>
                    </div>
                    <Progress value={rec.effectiveness} className="h-2" />

                    <div className="flex items-center justify-between text-sm">
                      <span>Equity Score</span>
                      <span>{rec.equityScore}/10</span>
                    </div>
                    <Progress value={rec.equityScore * 10} className="h-2" />
                  </div>

                  <div className="mt-3 p-2 bg-green-50 rounded text-sm">
                    <strong>Health Benefits:</strong> {rec.healthBenefits}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-2">Click "Run AI Analysis" to generate comprehensive insights</p>
            <p className="text-sm text-muted-foreground">
              Analyzes satellite imagery, IoT sensor data, and weather patterns for equitable urban cooling strategies
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
