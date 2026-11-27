import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { url, apiKey, collectionName, query, limit = 3 } = await request.json()

    const collectionInfoResponse = await fetch(`${url}/collections/${encodeURIComponent(collectionName)}`, {
      method: "GET",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
    })

    if (!collectionInfoResponse.ok) {
      const errorText = await collectionInfoResponse.text()
      console.error("Failed to get collection info:", errorText)
      return NextResponse.json({ error: "Failed to access collection" }, { status: 400 })
    }

    const collectionInfo = await collectionInfoResponse.json()
    console.log("[v0] Collection info:", JSON.stringify(collectionInfo, null, 2))

    const embedding = await generateEmbedding(query)

    let searchPayload: any
    const vectorsConfig = collectionInfo.result?.config?.params?.vectors

    if (typeof vectorsConfig === "object" && !vectorsConfig.size) {
      // Named vectors configuration
      const vectorNames = Object.keys(vectorsConfig)
      console.log("[v0] Using named vectors:", vectorNames)

      // Try common vector names or use the first available
      const vectorName =
        vectorNames.find((name) => ["text", "default", "embedding"].includes(name.toLowerCase())) || vectorNames[0]

      searchPayload = {
        vector: {
          name: vectorName,
          vector: embedding,
        },
        limit,
        with_payload: true,
        with_vector: false,
      }
    } else {
      // Single unnamed vector configuration
      console.log("[v0] Using unnamed vector")
      searchPayload = {
        vector: embedding,
        limit,
        with_payload: true,
        with_vector: false,
      }
    }

    console.log("[v0] Search payload:", JSON.stringify(searchPayload, null, 2))

    const response = await fetch(`${url}/collections/${encodeURIComponent(collectionName)}/points/search`, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(searchPayload),
    })

    if (response.ok) {
      const data = await response.json()
      console.log("[v0] Search results:", JSON.stringify(data, null, 2))
      return NextResponse.json({ results: data.result })
    } else {
      const errorText = await response.text()
      console.error("Qdrant query error:", errorText)
      return NextResponse.json({ error: "Query failed", details: errorText }, { status: 400 })
    }
  } catch (error) {
    console.error("Qdrant query error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function generateEmbedding(text: string): Promise<number[]> {
  // Using a more realistic embedding dimension (384 is common for sentence transformers)
  // In production, you should use a proper embedding model like OpenAI embeddings or sentence-transformers
  const dimension = 384

  // Generate a more realistic embedding based on text content
  const hash = simpleHash(text)
  const embedding = new Array(dimension).fill(0).map((_, i) => {
    const seed = hash + i
    return (Math.sin(seed) + Math.cos(seed * 1.5) + Math.sin(seed * 2.3)) / 3
  })

  // Normalize the vector
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0))
  return embedding.map((val) => val / magnitude)
}

// Simple hash function for consistent embeddings
function simpleHash(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash)
}
