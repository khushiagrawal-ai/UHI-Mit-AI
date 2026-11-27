import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { url, apiKey } = await request.json()

    const response = await fetch(`${url}/collections`, {
      method: "GET",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
    })

    if (response.ok) {
      return NextResponse.json({ status: "connected" })
    } else {
      return NextResponse.json({ status: "disconnected" }, { status: 400 })
    }
  } catch (error) {
    console.error("Qdrant health check error:", error)
    return NextResponse.json({ status: "disconnected" }, { status: 500 })
  }
}
