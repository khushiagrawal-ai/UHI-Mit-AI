import { NextResponse } from "next/server"
import { generateText } from "ai"

async function testGroqAPI() {
  const { createGroq } = await import("@ai-sdk/groq")
  const groq = createGroq({
    apiKey: process.env.GROQ_API_KEY,
  })

  const { text } = await generateText({
    model: groq("llama-3.1-8b-instant"),
    prompt: 'Say "API key is working" in exactly 4 words.',
    maxTokens: 10,
  })

  return text
}

async function testGeminiAPI() {
  const { createGoogleGenerativeAI } = await import("@ai-sdk/google")
  const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_API_KEY,
  })

  const { text } = await generateText({
    model: google("gemini-1.5-flash"),
    prompt: 'Say "API key is working" in exactly 4 words.',
    maxTokens: 10,
  })

  return text
}

async function testOpenAIAPI() {
  const { openai } = await import("@ai-sdk/openai")

  const { text } = await generateText({
    model: openai("gpt-4o-mini"),
    prompt: 'Say "API key is working" in exactly 4 words.',
    maxTokens: 10,
  })

  return text
}

export async function GET() {
  try {
    console.log("[v0] Testing available AI providers...")

    // Try Groq first (FREE)
    if (process.env.GROQ_API_KEY) {
      try {
        console.log("[v0] Testing Groq API...")
        const text = await testGroqAPI()
        console.log("[v0] Groq API working:", text)
        return NextResponse.json({
          valid: true,
          provider: "Groq (FREE)",
          message: "Groq API key is working correctly",
          response: text,
        })
      } catch (error: any) {
        console.log("[v0] Groq failed:", error.message)
      }
    }

    // Try Google Gemini (FREE)
    if (process.env.GOOGLE_API_KEY) {
      try {
        console.log("[v0] Testing Google Gemini API...")
        const text = await testGeminiAPI()
        console.log("[v0] Gemini API working:", text)
        return NextResponse.json({
          valid: true,
          provider: "Google Gemini (FREE)",
          message: "Google Gemini API key is working correctly",
          response: text,
        })
      } catch (error: any) {
        console.log("[v0] Gemini failed:", error.message)
      }
    }

    // Try OpenAI (PAID)
    if (process.env.OPENAI_API_KEY) {
      try {
        console.log("[v0] Testing OpenAI API...")
        const text = await testOpenAIAPI()
        console.log("[v0] OpenAI API working:", text)
        return NextResponse.json({
          valid: true,
          provider: "OpenAI (PAID)",
          message: "OpenAI API key is working correctly",
          response: text,
        })
      } catch (error: any) {
        console.log("[v0] OpenAI failed:", error.message)
      }
    }

    // No valid API keys found
    return NextResponse.json(
      {
        valid: false,
        error: "No valid API keys found. Add GROQ_API_KEY (free) or GOOGLE_API_KEY (free) to your .env.local file",
        instructions: {
          groq: "Get free key at: https://console.groq.com",
          gemini: "Get free key at: https://aistudio.google.com",
        },
      },
      { status: 400 },
    )
  } catch (error: any) {
    console.error("[v0] API validation error:", error)
    return NextResponse.json(
      {
        valid: false,
        error: "API validation failed: " + error.message,
      },
      { status: 500 },
    )
  }
}
