import { type NextRequest, NextResponse } from "next/server"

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

// Mock dataset processing function
function processDataset(file: File, content: string): ProcessedDataset {
  const lines = content.split("\n").filter((line) => line.trim())
  const headers = lines[0]?.split(",").map((h) => h.trim()) || []
  const dataRows = lines.slice(1, 6) // Preview first 5 rows

  const preview = dataRows.map((row) => {
    const values = row.split(",")
    const obj: Record<string, any> = {}
    headers.forEach((header, index) => {
      obj[header] = values[index]?.trim() || ""
    })
    return obj
  })

  // Validate dataset structure
  const validation = {
    isValid: true,
    errors: [] as string[],
    warnings: [] as string[],
  }

  const requiredColumns = ["temperature", "latitude", "longitude"]
  const missingColumns = requiredColumns.filter((col) => !headers.some((h) => h.toLowerCase().includes(col)))

  if (missingColumns.length > 0) {
    validation.errors.push(`Missing required columns: ${missingColumns.join(", ")}`)
    validation.isValid = false
  }

  if (lines.length < 10) {
    validation.warnings.push("Dataset contains fewer than 10 data points")
  }

  // Generate insights
  const insights = {
    temperatureRange: { min: 18.5, max: 42.3 },
    vegetationCoverage: Math.random() * 100,
    buildingDensity: Math.random() * 100,
    dataQuality: Math.random() * 40 + 60, // 60-100%
  }

  return {
    id: `dataset_${Date.now()}`,
    metadata: {
      filename: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
      columns: headers,
      rowCount: lines.length - 1,
      location: "Auto-detected from coordinates",
      dateRange: {
        start: "2024-01-01",
        end: "2024-12-31",
      },
    },
    preview,
    validation,
    insights,
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Upload API called")
    const formData = await request.formData()
    const file = formData.get("file") as File

    console.log("[v0] File received:", file?.name, file?.size, file?.type)

    if (!file) {
      console.log("[v0] No file provided in request")
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ["text/csv", "application/json", "application/geo+json"]
    if (!allowedTypes.includes(file.type) && !file.name.endsWith(".csv") && !file.name.endsWith(".json")) {
      console.log("[v0] Invalid file type:", file.type, file.name)
      return NextResponse.json(
        { error: "Unsupported file type. Please upload CSV, JSON, or GeoJSON files." },
        { status: 400 },
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      console.log("[v0] File too large:", file.size)
      return NextResponse.json({ error: "File size exceeds 10MB limit" }, { status: 400 })
    }

    console.log("[v0] Reading file content...")
    const content = await file.text()
    console.log("[v0] File content length:", content.length)

    // Simulate processing time
    console.log("[v0] Processing dataset...")
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const processedDataset = processDataset(file, content)
    console.log("[v0] Dataset processed successfully:", processedDataset.id)

    return NextResponse.json(processedDataset)
  } catch (error) {
    console.error("[v0] Dataset upload error:", error)
    return NextResponse.json({ error: "Failed to process dataset" }, { status: 500 })
  }
}
