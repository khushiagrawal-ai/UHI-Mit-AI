"use client"

import { useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { TemperatureOverview } from "@/components/temperature-overview"
import { VegetationCoverage } from "@/components/vegetation-coverage"
import { MitigationStrategies } from "@/components/mitigation-strategies"
import { InteractiveHeatMap } from "@/components/interactive-heat-map"
import { HistoricalTrends } from "@/components/historical-trends"
import { BuildingDensityAnalysis } from "@/components/building-density-analysis"
import { RealTimeMetrics } from "@/components/real-time-metrics"
import { AIAnalysisPanel } from "@/components/ai-analysis-panel"
import { DatasetUpload } from "@/components/dataset-upload"
import { EnhancedRecommendationsPanel } from "@/components/enhanced-recommendations-panel"
import { QdrantAIAssistant } from "@/components/qdrant-ai-assistant"
import { CityMitigationStrategies } from "@/components/city-mitigation-strategies"
import { MLPerformanceDashboard } from "@/components/ml-performance-dashboard"

interface LocationData {
  location: string
  coordinates?: { lat: number; lng: number }
  climate_zone: string
  urban_characteristics: string[]
  uhi_risk_factors: string[]
  suggested_datasets: string[]
  mitigation_priorities: string[]
}

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState("AI Assistant")
  const [uploadedDataset, setUploadedDataset] = useState<any>(null)
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null)

  const renderContent = () => {
    switch (activeSection) {
      case "AI Assistant":
        return <QdrantAIAssistant />
      case "ML Performance":
        return <MLPerformanceDashboard />
      case "Heat Map":
        return (
          <div className="space-y-6">
            <RealTimeMetrics dataset={uploadedDataset} location={selectedLocation} />
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <InteractiveHeatMap dataset={uploadedDataset} location={selectedLocation} />
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-1 gap-6">
                <TemperatureOverview dataset={uploadedDataset} location={selectedLocation} />
                <VegetationCoverage dataset={uploadedDataset} location={selectedLocation} />
              </div>
            </div>
          </div>
        )
      case "Temperature Data":
        return (
          <div className="space-y-6">
            <RealTimeMetrics dataset={uploadedDataset} location={selectedLocation} />
            <TemperatureOverview dataset={uploadedDataset} location={selectedLocation} />
            <HistoricalTrends dataset={uploadedDataset} location={selectedLocation} />
          </div>
        )
      case "Vegetation Coverage":
        return (
          <div className="space-y-6">
            <VegetationCoverage dataset={uploadedDataset} location={selectedLocation} />
            <HistoricalTrends dataset={uploadedDataset} location={selectedLocation} />
          </div>
        )
      case "Urban Density":
        return (
          <div className="space-y-6">
            <BuildingDensityAnalysis dataset={uploadedDataset} location={selectedLocation} />
            <HistoricalTrends dataset={uploadedDataset} location={selectedLocation} />
          </div>
        )
      case "Mitigation Strategies":
        return (
          <div className="space-y-6">
            <CityMitigationStrategies dataset={uploadedDataset} location={selectedLocation} />
            <AIAnalysisPanel dataset={uploadedDataset} location={selectedLocation} />
            <EnhancedRecommendationsPanel dataset={uploadedDataset} location={selectedLocation} />
            <MitigationStrategies dataset={uploadedDataset} location={selectedLocation} />
          </div>
        )
      case "Analytics":
        return (
          <div className="space-y-6">
            <RealTimeMetrics dataset={uploadedDataset} location={selectedLocation} />
            <HistoricalTrends dataset={uploadedDataset} location={selectedLocation} />
            <BuildingDensityAnalysis dataset={uploadedDataset} location={selectedLocation} />
          </div>
        )
      case "Data Upload":
        return (
          <div className="space-y-6">
            <DatasetUpload onDatasetUploaded={setUploadedDataset} />
          </div>
        )
      case "Reports":
        return (
          <div className="space-y-6">
            <AIAnalysisPanel dataset={uploadedDataset} location={selectedLocation} />
            <EnhancedRecommendationsPanel dataset={uploadedDataset} location={selectedLocation} />
          </div>
        )
      default:
        return (
          <div className="space-y-6">
            <RealTimeMetrics dataset={uploadedDataset} location={selectedLocation} />
            <InteractiveHeatMap dataset={uploadedDataset} location={selectedLocation} />
          </div>
        )
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader onLocationSelected={setSelectedLocation} />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </main>
      </div>
    </div>
  )
}
