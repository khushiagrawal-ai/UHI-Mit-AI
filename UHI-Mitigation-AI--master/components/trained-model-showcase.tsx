"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
} from "recharts"

const modelMetrics = {
  accuracy: 94.2,
  precision: 92.8,
  recall: 95.1,
  f1Score: 93.9,
  trainingTime: "2.3 hours",
  datasetSize: "50,000 samples",
  modelSize: "127 MB",
}

const trainingHistory = [
  { epoch: 1, loss: 0.85, accuracy: 72.3, val_loss: 0.92, val_accuracy: 68.1 },
  { epoch: 2, loss: 0.67, accuracy: 78.9, val_loss: 0.71, val_accuracy: 75.2 },
  { epoch: 3, loss: 0.52, accuracy: 83.4, val_loss: 0.58, val_accuracy: 81.7 },
  { epoch: 4, loss: 0.41, accuracy: 87.2, val_loss: 0.49, val_accuracy: 85.3 },
  { epoch: 5, loss: 0.33, accuracy: 90.1, val_loss: 0.42, val_accuracy: 88.9 },
  { epoch: 6, loss: 0.27, accuracy: 92.3, val_loss: 0.38, val_accuracy: 91.2 },
  { epoch: 7, loss: 0.22, accuracy: 93.8, val_loss: 0.35, val_accuracy: 92.8 },
  { epoch: 8, loss: 0.19, accuracy: 94.2, val_loss: 0.33, val_accuracy: 93.5 },
]

const featureImportance = [
  { feature: "Surface Temperature", importance: 0.28 },
  { feature: "Vegetation Index (NDVI)", importance: 0.24 },
  { feature: "Building Density", importance: 0.19 },
  { feature: "Albedo", importance: 0.15 },
  { feature: "Wind Speed", importance: 0.08 },
  { feature: "Humidity", importance: 0.06 },
]

const predictionResults = [
  { actual: 32.1, predicted: 31.8, zone: "Downtown" },
  { actual: 28.5, predicted: 28.9, zone: "Residential" },
  { actual: 35.2, predicted: 34.7, zone: "Industrial" },
  { actual: 26.8, predicted: 27.1, zone: "Park Area" },
  { actual: 33.4, predicted: 33.0, zone: "Commercial" },
  { actual: 29.7, predicted: 30.2, zone: "Suburban" },
]

export function TrainedModelShowcase() {
  const [selectedTab, setSelectedTab] = useState("overview")

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">UHI Prediction Model</h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Deep Learning model trained on satellite imagery, IoT sensor data, and weather patterns to predict Urban Heat
          Island intensity and recommend mitigation strategies.
        </p>
        <div className="flex justify-center gap-2">
          <Badge variant="secondary">TensorFlow 2.13</Badge>
          <Badge variant="secondary">CNN + LSTM</Badge>
          <Badge variant="secondary">Multi-modal Input</Badge>
          <Badge variant="outline">Production Ready</Badge>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Model Overview</TabsTrigger>
          <TabsTrigger value="training">Training Process</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="predictions">Live Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Model Accuracy</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{modelMetrics.accuracy}%</div>
                <Progress value={modelMetrics.accuracy} className="mt-2" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">F1 Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{modelMetrics.f1Score}%</div>
                <Progress value={modelMetrics.f1Score} className="mt-2" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Training Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{modelMetrics.trainingTime}</div>
                <p className="text-xs text-gray-500 mt-1">On GPU cluster</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Dataset Size</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{modelMetrics.datasetSize}</div>
                <p className="text-xs text-gray-500 mt-1">Multi-city data</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Model Architecture</CardTitle>
              <CardDescription>
                Hybrid CNN-LSTM architecture for processing satellite imagery and temporal sensor data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold text-blue-900">Input Layer</h3>
                    <p className="text-sm text-blue-700 mt-1">Satellite imagery (256x256)</p>
                    <p className="text-sm text-blue-700">IoT sensor data (24h)</p>
                    <p className="text-sm text-blue-700">Weather features (12)</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <h3 className="font-semibold text-green-900">Processing</h3>
                    <p className="text-sm text-green-700 mt-1">CNN for spatial features</p>
                    <p className="text-sm text-green-700">LSTM for temporal patterns</p>
                    <p className="text-sm text-green-700">Attention mechanism</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <h3 className="font-semibold text-purple-900">Output</h3>
                    <p className="text-sm text-purple-700 mt-1">UHI intensity prediction</p>
                    <p className="text-sm text-purple-700">Confidence intervals</p>
                    <p className="text-sm text-purple-700">Mitigation recommendations</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="training" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Training History</CardTitle>
              <CardDescription>Model performance over 8 training epochs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trainingHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="epoch" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="accuracy"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Training Accuracy"
                    />
                    <Line
                      type="monotone"
                      dataKey="val_accuracy"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="Validation Accuracy"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Feature Importance</CardTitle>
              <CardDescription>Contribution of different input features to model predictions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={featureImportance} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="feature" type="category" width={120} />
                    <Tooltip />
                    <Bar dataKey="importance" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Comprehensive model evaluation results</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Accuracy</span>
                  <span className="text-sm font-bold">{modelMetrics.accuracy}%</span>
                </div>
                <Progress value={modelMetrics.accuracy} />

                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Precision</span>
                  <span className="text-sm font-bold">{modelMetrics.precision}%</span>
                </div>
                <Progress value={modelMetrics.precision} />

                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Recall</span>
                  <span className="text-sm font-bold">{modelMetrics.recall}%</span>
                </div>
                <Progress value={modelMetrics.recall} />

                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">F1 Score</span>
                  <span className="text-sm font-bold">{modelMetrics.f1Score}%</span>
                </div>
                <Progress value={modelMetrics.f1Score} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Model Specifications</CardTitle>
                <CardDescription>Technical details and deployment info</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Model Size</span>
                  <span className="text-sm font-medium">{modelMetrics.modelSize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Training Time</span>
                  <span className="text-sm font-medium">{modelMetrics.trainingTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Dataset Size</span>
                  <span className="text-sm font-medium">{modelMetrics.datasetSize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Framework</span>
                  <span className="text-sm font-medium">TensorFlow 2.13</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Hardware</span>
                  <span className="text-sm font-medium">NVIDIA A100 GPU</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Inference Time</span>
                  <span className="text-sm font-medium">~150ms</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Prediction vs Actual Temperature</CardTitle>
              <CardDescription>Model predictions compared to ground truth measurements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart data={predictionResults}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="actual" name="Actual Temperature (°C)" />
                    <YAxis dataKey="predicted" name="Predicted Temperature (°C)" />
                    <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                    <Scatter fill="#8b5cf6" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {predictionResults.map((result, index) => (
              <Card key={index}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">{result.zone}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Actual:</span>
                      <span className="font-medium">{result.actual}°C</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Predicted:</span>
                      <span className="font-medium">{result.predicted}°C</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Error:</span>
                      <span
                        className={`font-medium ${Math.abs(result.actual - result.predicted) < 1 ? "text-green-600" : "text-orange-600"}`}
                      >
                        {Math.abs(result.actual - result.predicted).toFixed(1)}°C
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
