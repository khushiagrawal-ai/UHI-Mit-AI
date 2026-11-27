interface UHIData {
  temperature: number
  humidity: number
  vegetation: number
  buildingDensity: number
  windSpeed: number
  location: {
    lat: number
    lng: number
  }
  satelliteData?: {
    ndvi: number // Normalized Difference Vegetation Index
    lst: number // Land Surface Temperature
    albedo: number
  }
  iotSensors?: Array<{
    id: string
    temperature: number
    humidity: number
    timestamp: string
  }>
}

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

export class UHIAIService {
  private static instance: UHIAIService
  private baseUrl: string

  private constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || ""
  }

  public static getInstance(): UHIAIService {
    if (!UHIAIService.instance) {
      UHIAIService.instance = new UHIAIService()
    }
    return UHIAIService.instance
  }

  async analyzeUHI(data: UHIData): Promise<AIAnalysisResult> {
    try {
      if (!this.baseUrl) {
        return this.generateMockAnalysis(data)
      }

      const response = await fetch(`${this.baseUrl}/api/analyze-uhi`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error("UHI Analysis Error:", error)
      return this.generateMockAnalysis(data)
    }
  }

  private generateMockAnalysis(data: UHIData): AIAnalysisResult {
    const baseHeatIntensity = Math.min(
      10,
      (data.temperature - 20) / 2 + data.buildingDensity / 20 - data.vegetation / 20,
    )
    const riskLevel =
      baseHeatIntensity >= 8 ? "extreme" : baseHeatIntensity >= 6 ? "high" : baseHeatIntensity >= 4 ? "moderate" : "low"

    const iotAnalysis = data.iotSensors
      ? {
          activeCount: data.iotSensors.length,
          dataQuality: 85 + Math.random() * 15,
          averageTemperature:
            data.iotSensors.reduce((sum, sensor) => sum + sensor.temperature, 0) / data.iotSensors.length,
          temperatureVariance: Math.random() * 5 + 2,
        }
      : {
          activeCount: 24,
          dataQuality: 92,
          averageTemperature: data.temperature,
          temperatureVariance: 3.2,
        }

    const satelliteAnalysis = {
      coverage: 95 + Math.random() * 5,
      resolution: "10m",
      lastUpdated: "2 hours ago",
      vegetationIndex: data.satelliteData?.ndvi || data.vegetation / 100,
      surfaceTemperature: data.satelliteData?.lst || data.temperature + 2,
    }

    const recommendations = [
      {
        strategy: "Strategic Tree Planting & Urban Forestry",
        priority: "high",
        effectiveness: 85,
        description:
          "Plant native trees in heat hotspots with focus on low-income neighborhoods. Target 40% canopy coverage in priority zones.",
        estimatedCost: "$2.5M - $4M",
        timeframe: "2-5 years",
        carbonReduction: "1,200 tons CO2/year",
        energySavings: "15-25% cooling costs",
        healthBenefits: "Reduced heat-related illness by 30%, improved air quality",
        equityScore: 9,
      },
      {
        strategy: "Cool Roof & Green Roof Implementation",
        priority: "high",
        effectiveness: 78,
        description:
          "Install reflective cool roofs and green roofs on public buildings and incentivize private adoption in vulnerable areas.",
        estimatedCost: "$1.8M - $3.2M",
        timeframe: "1-3 years",
        carbonReduction: "800 tons CO2/year",
        energySavings: "20-30% building cooling",
        healthBenefits: "Improved indoor comfort, reduced heat stress",
        equityScore: 8,
      },
      {
        strategy: "Cool Pavement & Permeable Surfaces",
        priority: "medium",
        effectiveness: 72,
        description:
          "Replace dark asphalt with cool pavement materials and increase permeable surfaces for better heat management.",
        estimatedCost: "$3M - $5M",
        timeframe: "3-7 years",
        carbonReduction: "600 tons CO2/year",
        energySavings: "10-15% urban cooling",
        healthBenefits: "Reduced surface temperatures, better walkability",
        equityScore: 7,
      },
      {
        strategy: "Smart Urban Water Features",
        priority: "medium",
        effectiveness: 68,
        description:
          "Install smart fountains, misting systems, and water features in public spaces with IoT-controlled activation.",
        estimatedCost: "$800K - $1.5M",
        timeframe: "1-2 years",
        carbonReduction: "300 tons CO2/year",
        energySavings: "5-10% local cooling",
        healthBenefits: "Immediate heat relief, improved public comfort",
        equityScore: 8,
      },
    ]

    return {
      heatIntensity: Math.round(baseHeatIntensity * 10) / 10,
      riskLevel,
      recommendations,
      predictions: {
        nextHour: data.temperature + (Math.random() - 0.5) * 2,
        next6Hours: data.temperature + (Math.random() - 0.5) * 4,
        next24Hours: data.temperature + (Math.random() - 0.5) * 6,
        nextWeek: data.temperature + (Math.random() - 0.5) * 8,
        nextMonth: data.temperature + (Math.random() - 0.5) * 10,
      },
      dataSourceAnalysis: {
        satelliteImagery: satelliteAnalysis,
        iotSensors: iotAnalysis,
        weatherData: {
          humidity: data.humidity,
          windSpeed: data.windSpeed,
          cloudCover: Math.random() * 100,
          uvIndex: Math.random() * 11,
        },
      },
      equityAnalysis: {
        vulnerablePopulations: 25 + Math.random() * 20,
        incomeDisparity: baseHeatIntensity > 7 ? "High" : baseHeatIntensity > 5 ? "Medium" : "Low",
        accessToGreenSpace: Math.max(20, data.vegetation + Math.random() * 30),
        priorityZones: ["Downtown Core", "Industrial District", "Low-Income Housing Area", "Elderly Care Zone"],
      },
    }
  }

  async getMitigationStrategies(location: string, heatIntensity: number, budget?: number) {
    try {
      const params = new URLSearchParams({
        location,
        heatIntensity: heatIntensity.toString(),
        ...(budget && { budget: budget.toString() }),
      })

      const response = await fetch(`${this.baseUrl}/api/mitigation-strategies?${params}`)

      if (!response.ok) {
        throw new Error(`Strategy fetch failed: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error("Mitigation Strategy Error:", error)
      throw error
    }
  }

  async optimizeStrategies(request: {
    location: string
    heatIntensity: number
    budget?: number
    timeframe?: string
    priorities?: string[]
  }) {
    try {
      const response = await fetch(`${this.baseUrl}/api/mitigation-strategies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error(`Strategy optimization failed: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error("Strategy Optimization Error:", error)
      throw error
    }
  }
}

export const aiService = UHIAIService.getInstance()
