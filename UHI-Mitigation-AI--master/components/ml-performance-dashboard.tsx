"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
} from "recharts"
import { TrendingUp, Target, Zap, Database } from "lucide-react"

// Mock data for ML performance metrics
const trainingPerformanceData = [
  { epoch: 1, accuracy: 0.65, loss: 0.89, val_accuracy: 0.62, val_loss: 0.92 },
  { epoch: 2, accuracy: 0.72, loss: 0.76, val_accuracy: 0.69, val_loss: 0.81 },
  { epoch: 3, accuracy: 0.78, loss: 0.65, val_accuracy: 0.74, val_loss: 0.72 },
  { epoch: 4, accuracy: 0.83, loss: 0.54, val_accuracy: 0.79, val_loss: 0.63 },
  { epoch: 5, accuracy: 0.87, loss: 0.45, val_accuracy: 0.83, val_loss: 0.56 },
  { epoch: 6, accuracy: 0.89, loss: 0.38, val_accuracy: 0.85, val_loss: 0.49 },
  { epoch: 7, accuracy: 0.91, loss: 0.32, val_accuracy: 0.87, val_loss: 0.44 },
  { epoch: 8, accuracy: 0.93, loss: 0.28, val_accuracy: 0.89, val_loss: 0.39 },
  { epoch: 9, accuracy: 0.94, loss: 0.25, val_accuracy: 0.9, val_loss: 0.36 },
  { epoch: 10, accuracy: 0.95, loss: 0.22, val_accuracy: 0.91, val_loss: 0.33 },
]

const elbowMethodData = [
  { k: 1, wcss: 2850, silhouette: 0 },
  { k: 2, wcss: 1950, silhouette: 0.45 },
  { k: 3, wcss: 1420, silhouette: 0.62 },
  { k: 4, wcss: 1180, silhouette: 0.71 },
  { k: 5, wcss: 980, silhouette: 0.68 },
  { k: 6, wcss: 850, silhouette: 0.64 },
  { k: 7, wcss: 780, silhouette: 0.59 },
  { k: 8, wcss: 720, silhouette: 0.55 },
  { k: 9, wcss: 680, silhouette: 0.52 },
  { k: 10, wcss: 650, silhouette: 0.48 },
]

const accuracyVsKData = [
  { k: 1, accuracy: 0.68, precision: 0.65, recall: 0.72 },
  { k: 2, accuracy: 0.74, precision: 0.71, recall: 0.78 },
  { k: 3, accuracy: 0.82, precision: 0.79, recall: 0.85 },
  { k: 4, accuracy: 0.87, precision: 0.84, recall: 0.89 },
  { k: 5, accuracy: 0.89, precision: 0.86, recall: 0.91 },
  { k: 6, accuracy: 0.88, precision: 0.85, recall: 0.9 },
  { k: 7, accuracy: 0.86, precision: 0.83, recall: 0.88 },
  { k: 8, accuracy: 0.84, precision: 0.81, recall: 0.86 },
  { k: 9, accuracy: 0.82, precision: 0.79, recall: 0.84 },
  { k: 10, accuracy: 0.8, precision: 0.77, recall: 0.82 },
]

const confusionMatrixData = [
  { predicted: "High UHI", actual: "High UHI", value: 245, color: "#22c55e" },
  { predicted: "High UHI", actual: "Medium UHI", value: 23, color: "#fbbf24" },
  { predicted: "High UHI", actual: "Low UHI", value: 8, color: "#ef4444" },
  { predicted: "Medium UHI", actual: "High UHI", value: 18, color: "#fbbf24" },
  { predicted: "Medium UHI", actual: "Medium UHI", value: 198, color: "#22c55e" },
  { predicted: "Medium UHI", actual: "Low UHI", value: 15, color: "#fbbf24" },
  { predicted: "Low UHI", actual: "High UHI", value: 5, color: "#ef4444" },
  { predicted: "Low UHI", actual: "Medium UHI", value: 12, color: "#fbbf24" },
  { predicted: "Low UHI", actual: "Low UHI", value: 156, color: "#22c55e" },
]

const clusteringData = [
  { x: 25.5, y: 68.2, cluster: "Urban Dense", size: 120 },
  { x: 28.3, y: 45.1, cluster: "Urban Dense", size: 95 },
  { x: 31.2, y: 52.8, cluster: "Urban Dense", size: 110 },
  { x: 22.1, y: 78.5, cluster: "Green Urban", size: 85 },
  { x: 19.8, y: 82.3, cluster: "Green Urban", size: 75 },
  { x: 24.6, y: 71.9, cluster: "Green Urban", size: 90 },
  { x: 35.2, y: 25.4, cluster: "Industrial", size: 140 },
  { x: 38.1, y: 18.7, cluster: "Industrial", size: 155 },
  { x: 33.9, y: 31.2, cluster: "Industrial", size: 130 },
  { x: 16.5, y: 89.1, cluster: "Suburban", size: 60 },
  { x: 18.2, y: 85.6, cluster: "Suburban", size: 65 },
  { x: 20.3, y: 81.4, cluster: "Suburban", size: 70 },
]

export function MLPerformanceDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Database className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold">Qdrant Vector DB - ML Performance Analytics</h2>
        <Badge variant="secondary" className="ml-2">
          Urban Heat Island Collection
        </Badge>
      </div>

      <Tabs defaultValue="training" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="training">Model Training</TabsTrigger>
          <TabsTrigger value="clustering">K-Means Clustering</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
          <TabsTrigger value="evaluation">SVM Evaluation</TabsTrigger>
        </TabsList>

        <TabsContent value="training" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Final Accuracy</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">95.2%</div>
                <p className="text-xs text-muted-foreground">+2.1% from baseline</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Validation Loss</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0.33</div>
                <p className="text-xs text-muted-foreground">Converged at epoch 10</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Training Time</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24.5s</div>
                <p className="text-xs text-muted-foreground">Per epoch average</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Data Points</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,247</div>
                <p className="text-xs text-muted-foreground">Cities analyzed</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Training Performance Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={trainingPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="epoch" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="accuracy" stroke="#22c55e" name="Training Accuracy" />
                  <Line type="monotone" dataKey="val_accuracy" stroke="#3b82f6" name="Validation Accuracy" />
                  <Line type="monotone" dataKey="loss" stroke="#ef4444" name="Training Loss" />
                  <Line type="monotone" dataKey="val_loss" stroke="#f59e0b" name="Validation Loss" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clustering" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>K-Means Clustering Results</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ScatterChart data={clusteringData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="x" name="Temperature (°C)" />
                  <YAxis dataKey="y" name="Green Space (%)" />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter
                    name="Urban Dense"
                    data={clusteringData.filter((d) => d.cluster === "Urban Dense")}
                    fill="#ef4444"
                  />
                  <Scatter
                    name="Green Urban"
                    data={clusteringData.filter((d) => d.cluster === "Green Urban")}
                    fill="#22c55e"
                  />
                  <Scatter
                    name="Industrial"
                    data={clusteringData.filter((d) => d.cluster === "Industrial")}
                    fill="#f59e0b"
                  />
                  <Scatter
                    name="Suburban"
                    data={clusteringData.filter((d) => d.cluster === "Suburban")}
                    fill="#3b82f6"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Elbow Method - Optimal K</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={elbowMethodData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="k" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="wcss" stroke="#ef4444" name="WCSS" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Silhouette Score</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={elbowMethodData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="k" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="silhouette" fill="#22c55e" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Accuracy vs Number of K Values</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={accuracyVsKData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="k" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="accuracy" stroke="#22c55e" name="Accuracy" />
                  <Line type="monotone" dataKey="precision" stroke="#3b82f6" name="Precision" />
                  <Line type="monotone" dataKey="recall" stroke="#f59e0b" name="Recall" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="evaluation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SVM Confusion Matrix</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
                <div className="text-center font-medium text-sm">Predicted →</div>
                <div className="text-center font-medium text-sm">High UHI</div>
                <div className="text-center font-medium text-sm">Medium UHI</div>
                <div className="text-center font-medium text-sm">Low UHI</div>

                <div className="text-center font-medium text-sm">High UHI</div>
                <div className="bg-green-100 dark:bg-green-900 p-4 text-center font-bold rounded">245</div>
                <div className="bg-yellow-100 dark:bg-yellow-900 p-4 text-center font-bold rounded">18</div>
                <div className="bg-red-100 dark:bg-red-900 p-4 text-center font-bold rounded">5</div>

                <div className="text-center font-medium text-sm">Medium UHI</div>
                <div className="bg-yellow-100 dark:bg-yellow-900 p-4 text-center font-bold rounded">23</div>
                <div className="bg-green-100 dark:bg-green-900 p-4 text-center font-bold rounded">198</div>
                <div className="bg-yellow-100 dark:bg-yellow-900 p-4 text-center font-bold rounded">12</div>

                <div className="text-center font-medium text-sm">Low UHI</div>
                <div className="bg-red-100 dark:bg-red-900 p-4 text-center font-bold rounded">8</div>
                <div className="bg-yellow-100 dark:bg-yellow-900 p-4 text-center font-bold rounded">15</div>
                <div className="bg-green-100 dark:bg-green-900 p-4 text-center font-bold rounded">156</div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-center">89.2%</div>
                    <p className="text-center text-sm text-muted-foreground">Overall Accuracy</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-center">87.5%</div>
                    <p className="text-center text-sm text-muted-foreground">Precision</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-center">91.3%</div>
                    <p className="text-center text-sm text-muted-foreground">Recall</p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
