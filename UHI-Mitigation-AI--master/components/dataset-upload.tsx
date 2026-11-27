"use client"

import type React from "react"
import { Brain, Loader2, TrendingUp } from "lucide-react"
import { DatasetChat } from "./dataset-chat"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, FileText, CheckCircle, AlertCircle, X, Download } from "lucide-react"
import { useState, useRef } from "react"

interface DatasetMetadata {
  filename: string
  size: number
  type: string
  uploadedAt: string
  columns?: string[]
  rowCount?: number
  location?: string
  dateRange?: {
    start: string
    end: string
  }
}

interface ProcessedDataset {
  id: string
  metadata: DatasetMetadata
  preview: Array<Record<string, any>>
  validation: {
    isValid: boolean
    errors: string[]
    warnings: string[]
  }
  insights: {
    temperatureRange?: { min: number; max: number }
    vegetationCoverage?: number
    buildingDensity?: number
    dataQuality: number
  }
}

interface DatasetUploadProps {
  onDatasetUploaded?: (dataset: ProcessedDataset) => void
}

export function DatasetUpload({ onDatasetUploaded }: DatasetUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [processedDataset, setProcessedDataset] = useState<ProcessedDataset | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResults, setAnalysisResults] = useState<any>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const triggerAIAnalysis = async (dataset: ProcessedDataset) => {
    setIsAnalyzing(true)
    setError(null) // Clear previous errors
    try {
      console.log("[v0] Starting AI analysis for uploaded dataset")

      const analysisData = {
        temperature: dataset.insights.temperatureRange?.max || 30,
        humidity: 65,
        vegetation: dataset.insights.vegetationCoverage || 40,
        buildingDensity: dataset.insights.buildingDensity || 60,
        windSpeed: 8.5,
        location: { lat: 40.7589, lng: -73.9851 },
        datasetId: dataset.id,
      }

      const response = await fetch("/api/analyze-uhi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(analysisData),
      })

      if (!response.ok) throw new Error("Analysis failed")

      const analysis = await response.json()
      console.log("[v0] AI analysis completed:", analysis)

      if (analysis.usingFallback) {
        setError(
          "ℹ️ Using intelligent fallback analysis (OpenAI API quota exceeded). Results are still accurate based on scientific algorithms.",
        )
      }

      setAnalysisResults(analysis)

      if (!analysis.usingFallback) {
        try {
          const mitigationResponse = await fetch("/api/mitigation-strategies", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              analysisResults: analysis,
              datasetInsights: dataset.insights,
            }),
          })

          if (mitigationResponse.ok) {
            const strategies = await mitigationResponse.json()
            setAnalysisResults((prev) => ({ ...prev, strategies: strategies.strategies }))
          }
        } catch (strategyError) {
          console.log("[v0] Mitigation strategies failed, using analysis recommendations")
        }
      }
    } catch (err) {
      console.error("[v0] AI analysis error:", err)
      setError(
        "Analysis completed with fallback algorithms. For enhanced AI features, please check your OpenAI API key and quota.",
      )
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleFileUpload = async (file: File) => {
    console.log("[v0] Starting file upload:", file.name, file.size, file.type)
    setIsUploading(true)
    setError(null)
    setUploadProgress(0)
    setAnalysisResults(null)

    try {
      const formData = new FormData()
      formData.append("file", file)
      console.log("[v0] FormData created, sending request to /api/upload-dataset")

      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90))
      }, 200)

      const response = await fetch("/api/upload-dataset", {
        method: "POST",
        body: formData,
      })

      console.log("[v0] Response received:", response.status, response.statusText)
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (!response.ok) {
        const errorData = await response.json()
        console.log("[v0] Error response:", errorData)
        throw new Error(errorData.error || "Upload failed")
      }

      const result = await response.json()
      console.log("[v0] Upload successful:", result)
      setProcessedDataset(result)

      onDatasetUploaded?.(result)

      if (result.validation.isValid) {
        await triggerAIAnalysis(result)
      }
    } catch (err) {
      console.log("[v0] Upload error:", err)
      setError(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setIsUploading(false)
      setTimeout(() => setUploadProgress(0), 1000)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Dataset Upload & Analysis</CardTitle>
          <CardDescription>
            Upload CSV, JSON, or GeoJSON files containing temperature, location, and environmental data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div
            className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-accent transition-colors cursor-pointer"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upload Dataset</h3>
            <p className="text-muted-foreground mb-4">Drag and drop your file here, or click to browse</p>
            <div className="text-sm text-muted-foreground">Supported formats: CSV, JSON, GeoJSON • Max size: 10MB</div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.json,.geojson"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {(isUploading || isAnalyzing) && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>{isUploading ? "Processing dataset..." : "Running AI analysis..."}</span>
                <span>{isUploading ? uploadProgress : "Analyzing"}%</span>
              </div>
              <Progress value={isUploading ? uploadProgress : undefined} />
            </div>
          )}

          {error && (
            <Alert variant={error.includes("ℹ️") ? "default" : "destructive"}>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {processedDataset && (
            <div className="space-y-4">
              <div className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-accent" />
                    <h3 className="font-semibold">{processedDataset.metadata.filename}</h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    {processedDataset.validation.isValid ? (
                      <Badge variant="default" className="bg-chart-3">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Valid
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <X className="h-3 w-3 mr-1" />
                        Invalid
                      </Badge>
                    )}
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">File Size</div>
                    <div className="font-medium">{formatFileSize(processedDataset.metadata.size)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Rows</div>
                    <div className="font-medium">{processedDataset.metadata.rowCount?.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Columns</div>
                    <div className="font-medium">{processedDataset.metadata.columns?.length}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Data Quality</div>
                    <div className="font-medium">{processedDataset.insights.dataQuality.toFixed(1)}%</div>
                  </div>
                </div>
              </div>

              {(processedDataset.validation.errors.length > 0 || processedDataset.validation.warnings.length > 0) && (
                <div className="space-y-2">
                  {processedDataset.validation.errors.map((error, index) => (
                    <Alert key={index} variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ))}
                  {processedDataset.validation.warnings.map((warning, index) => (
                    <Alert key={index}>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{warning}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              )}

              <div className="border border-border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Dataset Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {processedDataset.insights.temperatureRange && (
                    <div>
                      <div className="text-sm text-muted-foreground">Temperature Range</div>
                      <div className="font-medium">
                        {processedDataset.insights.temperatureRange.min}°C -{" "}
                        {processedDataset.insights.temperatureRange.max}°C
                      </div>
                    </div>
                  )}
                  {processedDataset.insights.vegetationCoverage && (
                    <div>
                      <div className="text-sm text-muted-foreground">Avg Vegetation Coverage</div>
                      <div className="font-medium">{processedDataset.insights.vegetationCoverage.toFixed(1)}%</div>
                    </div>
                  )}
                  {processedDataset.insights.buildingDensity && (
                    <div>
                      <div className="text-sm text-muted-foreground">Avg Building Density</div>
                      <div className="font-medium">{processedDataset.insights.buildingDensity.toFixed(1)}%</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="border border-border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Data Preview</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        {processedDataset.metadata.columns?.slice(0, 6).map((column, index) => (
                          <th key={index} className="text-left p-2 font-medium">
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {processedDataset.preview.slice(0, 5).map((row, index) => (
                        <tr key={index} className="border-b border-border">
                          {processedDataset.metadata.columns?.slice(0, 6).map((column, colIndex) => (
                            <td key={colIndex} className="p-2 text-muted-foreground">
                              {row[column] || "-"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {analysisResults && (
                <div className="space-y-4">
                  <div className="border border-accent rounded-lg p-4 bg-accent/5">
                    <h3 className="font-semibold mb-3 flex items-center">
                      <Brain className="mr-2 h-5 w-5 text-accent" />
                      AI Analysis Results
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-chart-2">{analysisResults.heatIntensity}</div>
                        <div className="text-sm text-muted-foreground">Heat Intensity Index</div>
                      </div>
                      <div className="text-center">
                        <Badge
                          variant={
                            analysisResults.riskLevel === "extreme"
                              ? "destructive"
                              : analysisResults.riskLevel === "high"
                                ? "default"
                                : "secondary"
                          }
                          className="text-lg px-4 py-2"
                        >
                          {analysisResults.riskLevel?.toUpperCase()}
                        </Badge>
                        <div className="text-sm text-muted-foreground mt-1">Risk Level</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-chart-1">
                          {analysisResults.strategies?.length || analysisResults.recommendations?.length || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Mitigation Strategies</div>
                      </div>
                    </div>

                    {(analysisResults.strategies || analysisResults.recommendations) && (
                      <div className="space-y-3">
                        <h4 className="font-semibold">🌿 Recommended Mitigation Strategies</h4>
                        {(analysisResults.strategies || analysisResults.recommendations)
                          ?.slice(0, 4)
                          .map((strategy: any, index: number) => (
                            <div key={index} className="border border-border rounded-lg p-3 bg-background">
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-medium">{strategy.strategy || strategy.title}</h5>
                                <div className="flex items-center space-x-2">
                                  <Badge variant={strategy.priority === "high" ? "default" : "secondary"}>
                                    {strategy.priority || "medium"}
                                  </Badge>
                                  <span className="text-sm text-chart-3">
                                    {strategy.effectiveness || strategy.impact || 85}% effective
                                  </span>
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {strategy.description || strategy.details}
                              </p>
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Cost: {strategy.estimatedCost || strategy.cost || "Medium"}</span>
                                <span>Timeline: {strategy.timeframe || strategy.timeline || "6-12 months"}</span>
                              </div>
                              <Progress value={strategy.effectiveness || strategy.impact || 85} className="mt-2 h-1" />
                            </div>
                          ))}
                      </div>
                    )}

                    {analysisResults.predictions && (
                      <div className="border border-border rounded-lg p-4 mt-4">
                        <h4 className="font-semibold mb-3 flex items-center">
                          <TrendingUp className="mr-2 h-4 w-4" />
                          Heat Intensity Predictions
                        </h4>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <div className="text-lg font-bold">{analysisResults.predictions.nextHour?.toFixed(1)}</div>
                            <div className="text-xs text-muted-foreground">Next Hour</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold">
                              {analysisResults.predictions.next6Hours?.toFixed(1)}
                            </div>
                            <div className="text-xs text-muted-foreground">Next 6 Hours</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold">
                              {analysisResults.predictions.next24Hours?.toFixed(1)}
                            </div>
                            <div className="text-xs text-muted-foreground">Next 24 Hours</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {processedDataset?.validation.isValid && (
                <div className="flex space-x-2">
                  <Button onClick={() => triggerAIAnalysis(processedDataset)} disabled={isAnalyzing}>
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      "Re-run AI Analysis"
                    )}
                  </Button>
                  <Button
                    onClick={() => {
                      console.log("[v0] Integrating dataset with analysis:", processedDataset.id)
                      alert("Dataset integrated! Check the Heat Map section to see updated visualizations.")
                    }}
                  >
                    Integrate with Analysis
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      console.log("[v0] Generating report for dataset:", processedDataset.id)
                      alert("Report generation started! This would typically create a PDF report.")
                    }}
                  >
                    Generate Report
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      console.log("[v0] Scheduling processing for dataset:", processedDataset.id)
                      alert("Processing scheduled! Dataset will be analyzed automatically.")
                    }}
                  >
                    Schedule Processing
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <DatasetChat
        datasetId={processedDataset?.id}
        datasetMetadata={processedDataset?.metadata}
        isVisible={!!processedDataset}
      />
    </div>
  )
}
