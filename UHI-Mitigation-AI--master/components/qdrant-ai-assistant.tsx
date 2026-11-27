"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Send, Bot, User, Database, Cpu, Loader2 } from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  source: "qdrant" | "groq" | "hybrid"
  timestamp: Date
  confidence?: number
}

interface QdrantConfig {
  url: string
  apiKey: string
  collectionName: string
}

export function QdrantAIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm your Urban Heat Island AI Assistant. I can answer questions using both our specialized UHI knowledge base (Qdrant) and general AI capabilities (Groq). Ask me anything about urban heat islands, mitigation strategies, or climate data analysis.",
      source: "hybrid",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [qdrantStatus, setQdrantStatus] = useState<"connected" | "disconnected" | "checking">("checking")
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const qdrantConfig: QdrantConfig = {
    url: "https://bee79701-36b1-4d20-b04d-6677b959006d.us-east-1-1.aws.cloud.qdrant.io",
    apiKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.i8Bcw2rTXYHbAS2AkVG4rIdkxevPJu3jW7FUUIX5JDc",
    collectionName: "Urban heat island",
  }

  const suggestedQuestions = [
    "Which cities have the highest temperatures?",
    "Show me cities with good air quality (low AQI)",
    "Find cities with high urban greenness ratios",
    "Which cities have the highest health impact from heat?",
    "Compare energy consumption between different land cover types",
    "What's the relationship between population density and temperature?",
    "Find cities with high rainfall but still high temperatures",
    "Which cities need urgent heat mitigation strategies?",
  ]

  useEffect(() => {
    checkQdrantConnection()
  }, [])

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  const checkQdrantConnection = async () => {
    try {
      setQdrantStatus("checking")
      const response = await fetch("/api/qdrant/health", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(qdrantConfig),
      })

      if (response.ok) {
        setQdrantStatus("connected")
      } else {
        setQdrantStatus("disconnected")
      }
    } catch (error) {
      console.error("Qdrant connection check failed:", error)
      setQdrantStatus("disconnected")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      source: "hybrid",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      // First query Qdrant for specialized UHI knowledge
      const qdrantResponse = await fetch("/api/qdrant/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...qdrantConfig,
          query: userMessage.content,
          limit: 3,
        }),
      })

      let assistantMessage: Message

      if (qdrantResponse.ok && qdrantStatus === "connected") {
        const qdrantData = await qdrantResponse.json()

        if (qdrantData.results && qdrantData.results.length > 0) {
          // Use the new Qdrant chat API that integrates with real Groq
          const chatResponse = await fetch("/api/qdrant/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: userMessage.content,
              qdrantResults: qdrantData.results,
            }),
          })

          if (chatResponse.ok) {
            const chatData = await chatResponse.json()
            assistantMessage = {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: chatData.response,
              source: "qdrant",
              timestamp: new Date(),
              confidence: qdrantData.results[0].score,
            }
          } else {
            throw new Error("Failed to get AI response")
          }
        } else {
          // No relevant Qdrant results, use general Groq AI
          const chatResponse = await fetch("/api/qdrant/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: userMessage.content,
              qdrantResults: [],
            }),
          })

          const chatData = await chatResponse.json()
          assistantMessage = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content:
              chatData.response ||
              "I can help you with urban heat island questions. Could you please provide more specific details?",
            source: "groq",
            timestamp: new Date(),
          }
        }
      } else {
        // Qdrant not available, use general AI only
        const chatResponse = await fetch("/api/qdrant/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: userMessage.content,
            qdrantResults: [],
          }),
        })

        const chatData = await chatResponse.json()
        assistantMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            chatData.response ||
            "I can help you with urban heat island questions. Could you please provide more specific details?",
          source: "groq",
          timestamp: new Date(),
        }
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Error getting AI response:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "I apologize, but I encountered an error processing your request. Please try again. Make sure the Groq API is properly configured.",
        source: "hybrid",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "qdrant":
        return <Database className="h-4 w-4" />
      case "groq":
        return <Cpu className="h-4 w-4" />
      default:
        return <Bot className="h-4 w-4" />
    }
  }

  const getSourceColor = (source: string) => {
    switch (source) {
      case "qdrant":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "groq":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    }
  }

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Assistant Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                <span className="text-sm font-medium">Qdrant Vector DB</span>
                <Badge variant={qdrantStatus === "connected" ? "default" : "destructive"} className="text-xs">
                  {qdrantStatus === "checking" ? "Checking..." : qdrantStatus}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4" />
                <span className="text-sm font-medium">Groq AI</span>
                <Badge variant="default" className="text-xs">
                  Connected
                </Badge>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={checkQdrantConnection} disabled={qdrantStatus === "checking"}>
              {qdrantStatus === "checking" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
            </Button>
          </div>
          <Separator className="my-3" />
          <div className="text-sm text-muted-foreground">
            <p>
              <strong>Collection:</strong> {qdrantConfig.collectionName}
            </p>
            <p>
              <strong>Endpoint:</strong> {qdrantConfig.url.split(".")[0]}...aws.cloud.qdrant.io
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Suggested Questions Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Suggested Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {suggestedQuestions.map((question, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="justify-start text-left h-auto p-3 whitespace-normal bg-transparent"
                onClick={() => setInput(question)}
                disabled={isLoading}
              >
                {question}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chat Interface */}
      <Card className="h-[600px] flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Urban Heat Island AI Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`flex gap-3 max-w-[80%] ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <div className="flex-shrink-0">
                      {message.role === "user" ? (
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-primary-foreground" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                          {getSourceIcon(message.source)}
                        </div>
                      )}
                    </div>
                    <div
                      className={`rounded-lg p-3 ${
                        message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      {message.role === "assistant" && (
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="secondary" className={`text-xs ${getSourceColor(message.source)}`}>
                            {message.source === "qdrant"
                              ? "Vector DB"
                              : message.source === "groq"
                                ? "Groq AI"
                                : "Hybrid"}
                          </Badge>
                          {message.confidence && (
                            <Badge variant="outline" className="text-xs">
                              {Math.round(message.confidence * 100)}% match
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                  <div className="bg-muted rounded-lg p-3">
                    <p className="text-sm text-muted-foreground">Thinking...</p>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="p-4 border-t">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about urban heat islands, mitigation strategies, or climate data..."
                disabled={isLoading}
                className="flex-1"
              />
              <Button type="submit" disabled={isLoading || !input.trim()}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
