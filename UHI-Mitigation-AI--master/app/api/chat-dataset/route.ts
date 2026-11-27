import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"

interface Message {
  role: "user" | "assistant"
  content: string
}

interface ChatRequest {
  message: string
  datasetId?: string
  datasetMetadata?: any
  conversationHistory?: Message[]
}

async function generateWithAvailableProvider(prompt: string, maxTokens = 1000) {
  // Try Groq first (FREE)
  if (process.env.GROQ_API_KEY) {
    try {
      const { createGroq } = await import("@ai-sdk/groq")
      const groq = createGroq({ apiKey: process.env.GROQ_API_KEY })

      const { text } = await generateText({
        model: groq("llama-3.1-8b-instant"),
        prompt,
        maxTokens,
      })

      console.log("[v0] Response generated with Groq (FREE)")
      return text
    } catch (error: any) {
      console.log("[v0] Groq failed, trying next provider:", error.message)
    }
  }

  // Try Google Gemini (FREE)
  if (process.env.GOOGLE_API_KEY) {
    try {
      const { createGoogleGenerativeAI } = await import("@ai-sdk/google")
      const google = createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_API_KEY })

      const { text } = await generateText({
        model: google("gemini-1.5-flash"),
        prompt,
        maxTokens,
      })

      console.log("[v0] Response generated with Google Gemini (FREE)")
      return text
    } catch (error: any) {
      console.log("[v0] Gemini failed, trying next provider:", error.message)
    }
  }

  // Try OpenAI (PAID)
  if (process.env.OPENAI_API_KEY) {
    try {
      const { openai } = await import("@ai-sdk/openai")

      const { text } = await generateText({
        model: openai("gpt-4o-mini"),
        prompt,
        maxTokens,
      })

      console.log("[v0] Response generated with OpenAI (PAID)")
      return text
    } catch (error: any) {
      console.log("[v0] OpenAI failed:", error.message)
      throw error
    }
  }

  throw new Error("No valid AI provider available. Please add GROQ_API_KEY or GOOGLE_API_KEY to your .env.local file")
}

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Chat API called")

    const { message, datasetId, datasetMetadata, conversationHistory = [] }: ChatRequest = await request.json()

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    let datasetContext = ""
    if (datasetMetadata) {
      datasetContext = `
        Dataset Context:
        - Filename: ${datasetMetadata.filename}
        - Columns: ${datasetMetadata.columns?.join(", ") || "Not available"}
        - Row Count: ${datasetMetadata.rowCount?.toLocaleString() || "Unknown"}
        - File Size: ${datasetMetadata.size} bytes
        - Type: ${datasetMetadata.type}
        - Uploaded: ${new Date(datasetMetadata.uploadedAt).toLocaleString()}
        - Dataset ID: ${datasetId}
        
        This dataset contains Urban Heat Island (UHI) related environmental data.
        You can reference specific columns and provide insights based on typical UHI datasets.
      `
    }

    let conversationContext = ""
    if (conversationHistory.length > 0) {
      conversationContext =
        "\nRecent Conversation:\n" +
        conversationHistory
          .slice(-3)
          .map((msg) => `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`)
          .join("\n") +
        "\n"
    }

    console.log("[v0] Generating response with available AI provider...")

    const text = await generateWithAvailableProvider(
      `
        You are an expert Urban Heat Island (UHI) mitigation specialist and environmental data analyst. 
        
        ${datasetContext}
        ${conversationContext}
        
        Current User Question: ${message}
        
        Please provide helpful, accurate information about:
        - UHI mitigation strategies (green roofs, urban forests, cool pavements, etc.)
        - Data analysis insights and interpretations
        - Urban planning and policy recommendations  
        - Environmental impact assessments
        - Cost-effective implementation approaches
        - Temperature reduction techniques
        - Sustainable urban development practices
        
        Guidelines:
        - Keep responses practical, evidence-based, and actionable
        - If asked about specific data analysis, provide methodological guidance
        - Include quantitative estimates when possible (temperature reductions, costs, timelines)
        - Reference best practices from successful UHI mitigation projects
        - If you don't have access to actual dataset values, explain what analysis could be performed
        - Be conversational but professional
        - Use bullet points or numbered lists for clarity when appropriate
      `,
      1000,
    )

    console.log("[v0] Response generated successfully")

    return NextResponse.json({
      response: text,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("Chat API Error:", error)

    let errorMessage = "Failed to generate response"
    if (error.message?.includes("No valid AI provider")) {
      errorMessage =
        "No AI provider configured. Please add GROQ_API_KEY (free) or GOOGLE_API_KEY (free) to your .env.local file"
    } else if (error.message?.includes("quota")) {
      errorMessage = "API quota exceeded. Try using a free provider like Groq or Google Gemini."
    } else if (error.message?.includes("rate limit")) {
      errorMessage = "Rate limit exceeded. Please wait a moment and try again."
    } else if (error.message?.includes("invalid")) {
      errorMessage = "Invalid API key. Please check your API configuration."
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: error.message,
      },
      { status: 500 },
    )
  }
}
