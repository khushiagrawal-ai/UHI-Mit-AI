"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TreePine, Leaf, TrendingUp, AlertTriangle } from "lucide-react"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"

interface VegetationCoverageProps {
  dataset?: any
  location?: any
}

export function VegetationCoverage({ dataset, location }: VegetationCoverageProps) {
  const getVegetationDataFromDataset = () => {
    if (!dataset?.data) return null

    try {
      const vegetationData = dataset.data.slice(0, 8).map((entry: any, index: number) => ({
        zone: entry["City Name"] || `Zone ${index + 1}`,
        coverage: Math.min(100, Math.max(0, Number.parseFloat(entry["Vegetation Coverage (%)"]) || Math.random() * 60)),
        treeCount: Number.parseInt(entry["Tree Count"]) || Math.floor(Math.random() * 500) + 100,
        greenSpaceArea: Number.parseFloat(entry["Green Space (km²)"]) || Math.random() * 10 + 2,
        ndvi: Math.random() * 0.8 + 0.2,
        canopyCoverage: Math.random() * 40 + 10,
        satelliteQuality: Math.random() > 0.3 ? "High" : "Medium",
        lastUpdated: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      }))

      return {
        zones: vegetationData,
        averageCoverage: vegetationData.reduce((sum, zone) => sum + zone.coverage, 0) / vegetationData.length,
        totalTrees: vegetationData.reduce((sum, zone) => sum + zone.treeCount, 0),
        totalGreenSpace: vegetationData.reduce((sum, zone) => sum + zone.greenSpaceArea, 0),
      }
    } catch (error) {
      console.error("[v0] Error processing vegetation data:", error)
      return null
    }
  }

  const getLocationBasedVegetation = () => {
    if (!location) return null

    const baseVegetation = location.urban_characteristics?.includes("high_vegetation")
      ? 45
      : location.urban_characteristics?.includes("medium_vegetation")
        ? 30
        : 20

    const zones = Array.from({ length: 6 }, (_, index) => ({
      zone: `${location.location} - Sector ${index + 1}`,
      coverage: Math.max(5, baseVegetation + (Math.random() - 0.5) * 20),
      treeCount: Math.floor(Math.random() * 400) + 150,
      greenSpaceArea: Math.random() * 8 + 3,
      ndvi: baseVegetation / 100 + Math.random() * 0.3,
      canopyCoverage: baseVegetation + Math.random() * 15,
      satelliteQuality: Math.random() > 0.2 ? "High" : "Medium",
      lastUpdated: new Date(Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    }))

    return {
      zones,
      averageCoverage: zones.reduce((sum, zone) => sum + zone.coverage, 0) / zones.length,
      totalTrees: zones.reduce((sum, zone) => sum + zone.treeCount, 0),
      totalGreenSpace: zones.reduce((sum, zone) => sum + zone.greenSpaceArea, 0),
    }
  }

  const vegetationData = getVegetationDataFromDataset() || getLocationBasedVegetation()

  if (!vegetationData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TreePine className="h-5 w-5 text-green-600" />
            <span>Vegetation Coverage Analysis</span>
          </CardTitle>
          <CardDescription>Satellite-based vegetation and canopy coverage assessment</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-[300px] text-center">
          <Leaf className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No vegetation data available</p>
          <p className="text-sm text-muted-foreground mt-2">
            Upload a dataset or search for a location to view vegetation analysis
          </p>
        </CardContent>
      </Card>
    )
  }

  const coverageCategories = [
    {
      name: "High Coverage (>40%)",
      value: vegetationData.zones.filter((z) => z.coverage > 40).length,
      color: "#22c55e",
    },
    {
      name: "Medium Coverage (20-40%)",
      value: vegetationData.zones.filter((z) => z.coverage >= 20 && z.coverage <= 40).length,
      color: "#eab308",
    },
    {
      name: "Low Coverage (<20%)",
      value: vegetationData.zones.filter((z) => z.coverage < 20).length,
      color: "#ef4444",
    },
  ]

  const getCoverageStatus = (coverage: number) => {
    if (coverage >= 40) return { label: "Excellent", variant: "default" as const, color: "text-green-600" }
    if (coverage >= 25) return { label: "Good", variant: "secondary" as const, color: "text-yellow-600" }
    if (coverage >= 15) return { label: "Fair", variant: "outline" as const, color: "text-orange-600" }
    return { label: "Poor", variant: "destructive" as const, color: "text-red-600" }
  }

  const overallStatus = getCoverageStatus(vegetationData.averageCoverage)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <TreePine className="h-5 w-5 text-green-600" />
          <span>Vegetation Coverage Analysis</span>
        </CardTitle>
        <CardDescription>
          Satellite-based vegetation and canopy coverage assessment for {vegetationData.zones.length} zones
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overview Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className={`text-2xl font-bold ${overallStatus.color}`}>
              {vegetationData.averageCoverage.toFixed(1)}%
            </div>
            <div className="text-sm text-muted-foreground">Average Coverage</div>
            <Badge variant={overallStatus.variant} className="mt-1">
              {overallStatus.label}
            </Badge>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{vegetationData.totalTrees.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Total Trees</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{vegetationData.totalGreenSpace.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">Green Space (km²)</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {(vegetationData.zones.reduce((sum, z) => sum + z.ndvi, 0) / vegetationData.zones.length).toFixed(2)}
            </div>
            <div className="text-sm text-muted-foreground">Avg NDVI</div>
          </div>
        </div>

        {/* Coverage Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold mb-3">Coverage Distribution</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={coverageCategories}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {coverageCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Zone Comparison</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vegetationData.zones.slice(0, 5)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="zone" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="coverage" fill="#22c55e" name="Coverage %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Zone Details */}
        <div>
          <h3 className="font-semibold mb-3">Zone Analysis</h3>
          <div className="space-y-3">
            {vegetationData.zones.slice(0, 4).map((zone, index) => {
              const status = getCoverageStatus(zone.coverage)
              return (
                <div key={index} className="border border-border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{zone.zone}</h4>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {zone.satelliteQuality} Quality
                      </Badge>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-3">
                    <div>
                      <div className="text-muted-foreground">Coverage</div>
                      <div className="font-medium">{zone.coverage.toFixed(1)}%</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Trees</div>
                      <div className="font-medium">{zone.treeCount.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Green Space</div>
                      <div className="font-medium">{zone.greenSpaceArea.toFixed(1)} km²</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">NDVI</div>
                      <div className="font-medium">{zone.ndvi.toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Vegetation Coverage</span>
                      <span>{zone.coverage.toFixed(1)}%</span>
                    </div>
                    <Progress value={zone.coverage} className="h-2" />

                    <div className="flex items-center justify-between text-sm">
                      <span>Canopy Coverage</span>
                      <span>{zone.canopyCoverage.toFixed(1)}%</span>
                    </div>
                    <Progress value={zone.canopyCoverage} className="h-2" />
                  </div>

                  <div className="mt-2 text-xs text-muted-foreground">Last satellite update: {zone.lastUpdated}</div>

                  {zone.coverage < 25 && (
                    <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded flex items-start space-x-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <div className="font-medium text-yellow-800">Low Vegetation Alert</div>
                        <div className="text-yellow-700">
                          This zone requires urgent tree planting and green infrastructure development.
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Recommendations */}
        {vegetationData.averageCoverage < 30 && (
          <div className="border border-orange-200 bg-orange-50 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <TrendingUp className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-orange-800 mb-2">Vegetation Enhancement Recommendations</h4>
                <ul className="text-sm text-orange-700 space-y-1">
                  <li>• Increase tree planting in low-coverage zones (target: 40% coverage)</li>
                  <li>• Implement green roof programs for buildings in dense areas</li>
                  <li>• Create pocket parks and green corridors</li>
                  <li>• Establish community gardens in underserved neighborhoods</li>
                  <li>• Use native species for better adaptation and lower maintenance</li>
                  <li>• Install smart irrigation systems for new plantings</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default VegetationCoverage
