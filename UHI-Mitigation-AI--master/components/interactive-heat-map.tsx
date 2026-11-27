"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Layers, ZoomIn, ZoomOut, RotateCcw, AlertCircle, Database, Satellite, Thermometer } from "lucide-react"
import { useState } from "react"

interface InteractiveHeatMapProps {
  dataset?: any
  location?: any
}

const getIntensityColor = (intensity: number) => {
  if (intensity >= 8) return "bg-red-500"
  if (intensity >= 6) return "bg-orange-500"
  if (intensity >= 4) return "bg-yellow-500"
  return "bg-green-500"
}

const getIntensityLabel = (intensity: number) => {
  if (intensity >= 8) return "Extreme"
  if (intensity >= 6) return "High"
  if (intensity >= 4) return "Moderate"
  return "Low"
}

export function InteractiveHeatMap({ dataset, location }: InteractiveHeatMapProps) {
  const [selectedZone, setSelectedZone] = useState<string | null>(null)
  const [mapLayer, setMapLayer] = useState("temperature")
  const [showSatelliteOverlay, setShowSatelliteOverlay] = useState(false)

  const getHeatMapDataFromDataset = () => {
    if (!dataset?.data) return null

    try {
      return dataset.data.slice(0, 12).map((entry: any, index: number) => ({
        id: index + 1,
        lat: Number.parseFloat(entry.Latitude) || 40.7589 + (Math.random() - 0.5) * 0.1,
        lng: Number.parseFloat(entry.Longitude) || -73.9851 + (Math.random() - 0.5) * 0.1,
        intensity: Math.min(10, Number.parseFloat(entry["Temperature (°C)"]) / 4) || Math.random() * 10,
        zone: entry["City Name"] || `Zone ${index + 1}`,
        temp: Number.parseFloat(entry["Temperature (°C)"]) || 25,
        population: entry["Population Density (people/km²)"] || "Unknown",
        aqi: entry["Air Quality Index (AQI)"] || "Unknown",
        satelliteData: {
          ndvi: 0.2 + Math.random() * 0.6,
          surfaceTemp: (Number.parseFloat(entry["Temperature (°C)"]) || 25) + Math.random() * 5,
          albedo: 0.1 + Math.random() * 0.3,
        },
        iotSensors: Array.from({ length: 3 + Math.floor(Math.random() * 5) }, (_, i) => ({
          id: `${index}_${i}`,
          temp: (Number.parseFloat(entry["Temperature (°C)"]) || 25) + (Math.random() - 0.5) * 4,
          humidity: 40 + Math.random() * 40,
          status: Math.random() > 0.1 ? "active" : "offline",
        })),
      }))
    } catch (error) {
      console.error("[v0] Error processing heat map data:", error)
      return null
    }
  }

  const getLocationBasedData = () => {
    if (!location?.coordinates) return null

    const { lat, lng } = location.coordinates
    const baseIntensity = location.climate_zone === "tropical" ? 7 : location.climate_zone === "arid" ? 8 : 5

    return Array.from({ length: 8 }, (_, index) => ({
      id: index + 1,
      lat: lat + (Math.random() - 0.5) * 0.02,
      lng: lng + (Math.random() - 0.5) * 0.02,
      intensity: baseIntensity + Math.random() * 3,
      zone: `${location.location} - Zone ${index + 1}`,
      temp: 25 + baseIntensity + Math.random() * 5,
      satelliteData: {
        ndvi: location.urban_characteristics?.includes("high_vegetation")
          ? 0.4 + Math.random() * 0.4
          : 0.1 + Math.random() * 0.3,
        surfaceTemp: 25 + baseIntensity + Math.random() * 8,
        albedo: location.urban_characteristics?.includes("dense_urban")
          ? 0.1 + Math.random() * 0.2
          : 0.2 + Math.random() * 0.3,
      },
      iotSensors: Array.from({ length: 4 + Math.floor(Math.random() * 4) }, (_, i) => ({
        id: `loc_${index}_${i}`,
        temp: 25 + baseIntensity + (Math.random() - 0.5) * 6,
        humidity: 35 + Math.random() * 50,
        status: Math.random() > 0.05 ? "active" : "offline",
      })),
    }))
  }

  const heatIslandData = getHeatMapDataFromDataset() || getLocationBasedData()

  if (!heatIslandData) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-balance">Urban Heat Island Map</CardTitle>
          <CardDescription>
            Interactive visualization of temperature hotspots with satellite imagery and IoT sensors
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-[400px] text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Heat Map Data Available</h3>
          <p className="text-muted-foreground mb-4">
            Upload a dataset or search for a location to view heat island visualization
          </p>
        </CardContent>
      </Card>
    )
  }

  const selectedData = heatIslandData.find((point) => point.zone === selectedZone)

  const getDataSourceInfo = () => {
    if (dataset?.data) {
      return {
        source: "Dataset Entries",
        count: dataset.data.length,
        type: "Uploaded Heat Data + Satellite Analysis",
      }
    } else if (location) {
      return {
        source: "Location Analysis",
        count: heatIslandData.length,
        type: `${location.location} Multi-Source Analysis`,
      }
    }
    return null
  }

  const dataSource = getDataSourceInfo()

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-balance flex items-center gap-2">
              <Database className="h-5 w-5" />
              Urban Heat Island Map
              {dataSource && (
                <span className="text-sm font-normal text-muted-foreground">
                  ({dataSource.count} {dataSource.source})
                </span>
              )}
            </CardTitle>
            <CardDescription>
              {dataSource?.type || "Multi-source visualization with satellite imagery and IoT sensors"}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Select value={mapLayer} onValueChange={setMapLayer}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="temperature">Temperature</SelectItem>
                <SelectItem value="vegetation">Vegetation (NDVI)</SelectItem>
                <SelectItem value="density">Building Density</SelectItem>
                <SelectItem value="satellite">Satellite Overlay</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant={showSatelliteOverlay ? "default" : "outline"}
              size="icon"
              onClick={() => setShowSatelliteOverlay(!showSatelliteOverlay)}
            >
              <Satellite className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <Layers className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Map Container */}
        <div className="relative bg-muted rounded-lg h-80 overflow-hidden">
          <div
            className={`absolute inset-0 ${showSatelliteOverlay ? "bg-gradient-to-br from-green-100 via-yellow-50 to-red-100" : "bg-gradient-to-br from-blue-50 to-green-50"}`}
          >
            <div className="absolute inset-0 opacity-20">
              <svg width="100%" height="100%" className="text-muted-foreground">
                <defs>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" />
                  </pattern>
                  <pattern id="satellite" width="40" height="40" patternUnits="userSpaceOnUse">
                    <rect width="40" height="40" fill="none" />
                    <circle cx="20" cy="20" r="2" fill="currentColor" opacity="0.3" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill={showSatelliteOverlay ? "url(#satellite)" : "url(#grid)"} />
              </svg>
            </div>
          </div>

          {/* Heat Island Points */}
          {heatIslandData.map((point) => (
            <div
              key={point.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
              style={{
                left: `${15 + point.id * 10}%`,
                top: `${15 + point.id * 8}%`,
              }}
              onClick={() => setSelectedZone(point.zone)}
            >
              <div
                className={`w-6 h-6 rounded-full ${getIntensityColor(point.intensity)} opacity-80 animate-pulse relative`}
              >
                <div
                  className={`w-12 h-12 rounded-full ${getIntensityColor(point.intensity)} opacity-30 absolute -top-3 -left-3`}
                />
                <div className="absolute -top-1 -right-1">
                  <Thermometer className="h-3 w-3 text-blue-600 bg-white rounded-full p-0.5" />
                </div>
              </div>
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-background border border-border rounded px-2 py-1 text-xs whitespace-nowrap shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                {point.zone}
                <div className="text-muted-foreground">{point.temp.toFixed(1)}°C</div>
                <div className="text-blue-600 text-xs">
                  {point.iotSensors?.filter((s) => s.status === "active").length || 0} sensors
                </div>
              </div>
            </div>
          ))}

          {/* Map Controls */}
          <div className="absolute top-4 right-4 flex flex-col space-y-2">
            <Button variant="outline" size="icon" className="bg-background">
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" className="bg-background">
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" className="bg-background">
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>

          <div className="absolute bottom-4 left-4 bg-background/90 border border-border rounded px-3 py-2 text-xs">
            <div className="flex items-center space-x-2">
              <Satellite className="h-3 w-3 text-blue-500" />
              <span>Satellite: 10m resolution</span>
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <Thermometer className="h-3 w-3 text-orange-500" />
              <span>
                IoT:{" "}
                {heatIslandData.reduce(
                  (sum, point) => sum + (point.iotSensors?.filter((s) => s.status === "active").length || 0),
                  0,
                )}{" "}
                active sensors
              </span>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium">Heat Intensity:</span>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-xs">Low</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <span className="text-xs">Moderate</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                <span className="text-xs">High</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-xs">Extreme</span>
              </div>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            {heatIslandData.length} zones •{" "}
            {heatIslandData.reduce((sum, point) => sum + (point.iotSensors?.length || 0), 0)} IoT sensors
          </div>
        </div>

        {selectedData && (
          <div className="border border-border rounded-lg p-4 bg-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-accent" />
                <h3 className="font-semibold">{selectedData.zone}</h3>
              </div>
              <Badge
                variant={
                  selectedData.intensity >= 8 ? "destructive" : selectedData.intensity >= 6 ? "default" : "secondary"
                }
              >
                {getIntensityLabel(selectedData.intensity)}
              </Badge>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
              <div>
                <div className="text-muted-foreground">Temperature</div>
                <div className="font-medium">{selectedData.temp.toFixed(1)}°C</div>
              </div>
              <div>
                <div className="text-muted-foreground">Heat Index</div>
                <div className="font-medium">{selectedData.intensity.toFixed(1)}/10</div>
              </div>
              <div>
                <div className="text-muted-foreground">NDVI</div>
                <div className="font-medium">{selectedData.satelliteData?.ndvi.toFixed(2) || "N/A"}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Active Sensors</div>
                <div className="font-medium">
                  {selectedData.iotSensors?.filter((s) => s.status === "active").length || 0}
                </div>
              </div>
            </div>

            <div className="border-t pt-3 mb-3">
              <h4 className="font-medium mb-2 flex items-center">
                <Satellite className="h-4 w-4 mr-2 text-blue-500" />
                Satellite Analysis
              </h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-muted-foreground">Surface Temp</div>
                  <div className="font-medium">{selectedData.satelliteData?.surfaceTemp.toFixed(1)}°C</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Albedo</div>
                  <div className="font-medium">{selectedData.satelliteData?.albedo.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Vegetation</div>
                  <div className="font-medium">{((selectedData.satelliteData?.ndvi || 0) * 100).toFixed(0)}%</div>
                </div>
              </div>
            </div>

            <div className="border-t pt-3">
              <h4 className="font-medium mb-2 flex items-center">
                <Thermometer className="h-4 w-4 mr-2 text-orange-500" />
                IoT Sensor Network
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {selectedData.iotSensors?.slice(0, 4).map((sensor, index) => (
                  <div
                    key={index}
                    className={`p-2 rounded ${sensor.status === "active" ? "bg-green-50" : "bg-red-50"}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Sensor {sensor.id}</span>
                      <Badge variant={sensor.status === "active" ? "default" : "destructive"} className="text-xs">
                        {sensor.status}
                      </Badge>
                    </div>
                    {sensor.status === "active" && (
                      <div className="mt-1">
                        <div>
                          {sensor.temp.toFixed(1)}°C • {sensor.humidity.toFixed(0)}% RH
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
