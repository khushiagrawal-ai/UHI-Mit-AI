"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MessageCircle, Send, Bot, User, Loader2, AlertCircle, CheckCircle } from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface DatasetChatProps {
  datasetId?: string
  datasetMetadata?: any
  isVisible?: boolean
}

export function DatasetChat({ datasetId, datasetMetadata, isVisible = false }: DatasetChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [apiKeyStatus, setApiKeyStatus] = useState<"unknown" | "valid" | "invalid">("unknown")
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Check API key status when component mounts
  useEffect(() => {
    checkApiKey()
  }, [])

  const checkApiKey = async () => {
    try {
      const response = await fetch("/api/validate-api-key")
      const result = await response.json()
      setApiKeyStatus(result.valid ? "valid" : "invalid")
      if (!result.valid) {
        setError(result.error)
      }
    } catch (err) {
      setApiKeyStatus("invalid")
      setError("Failed to validate API key")
    }
  }

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/chat-dataset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input.trim(),
          datasetId,
          datasetMetadata,
          conversationHistory: messages.slice(-5), // Last 5 messages for context
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to get response")
      }

      const result = await response.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: result.response,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (err) {
      console.error("[v0] Chat error:", err)
      setError(err instanceof Error ? err.message : "Failed to get response")

      // Add error message to chat
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error processing your request. Please check your API key and try again.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (!isVisible) return null

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <MessageCircle className="mr-2 h-5 w-5" />
            Dataset AI Assistant
          </CardTitle>
          <div className="flex items-center space-x-2">
            {apiKeyStatus === "valid" && (
              <Badge variant="default" className="bg-green-500">
                <CheckCircle className="h-3 w-3 mr-1" />
                API Ready
              </Badge>
            )}
            {apiKeyStatus === "invalid" && (
              <Badge variant="destructive">
                <AlertCircle className="h-3 w-3 mr-1" />
                API Issue
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={checkApiKey}>
              Test API Key
            </Button>
          </div>
        </div>
        {datasetId && (
          <p className="text-sm text-muted-foreground">
            Ask questions about your uploaded dataset and get UHI mitigation recommendations.
          </p>
        )}
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {apiKeyStatus === "invalid" && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>API Key Issue:</strong> {error || "Please check your OpenAI API key in the .env.local file."}
              <br />
              <strong>How to fix:</strong>
              <ol className="list-decimal list-inside mt-2 space-y-1">
                <li>
                  Create a file named <code className="bg-muted px-1 rounded">.env.local</code> in your project root
                </li>
                <li>
                  Add: <code className="bg-muted px-1 rounded">OPENAI_API_KEY=your_api_key_here</code>
                </li>
                <li>
                  Get your API key from{" "}
                  <a
                    href="https://platform.openai.com/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline"
                  >
                    OpenAI Platform
                  </a>
                </li>
                <li>Restart your development server</li>
              </ol>
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          {/* Messages */}
          <div className="h-96 overflow-y-auto border border-border rounded-lg p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Ready to help with your dataset!</p>
                <p className="text-sm">Ask me about:</p>
                <ul className="text-sm mt-2 space-y-1">
                  <li>• Temperature patterns and trends</li>
                  <li>• UHI mitigation strategies</li>
                  <li>• Data insights and analysis</li>
                  <li>• Environmental recommendations</li>
                </ul>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start space-x-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role === "assistant" && (
                  <div className="flex-shrink-0">
                    <Bot className="h-6 w-6 text-accent" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === "user" ? "bg-accent text-accent-foreground ml-auto" : "bg-muted"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">{message.timestamp.toLocaleTimeString()}</p>
                </div>
                {message.role === "user" && (
                  <div className="flex-shrink-0">
                    <User className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start space-x-3">
                <Bot className="h-6 w-6 text-accent" />
                <div className="bg-muted rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="flex space-x-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                datasetId
                  ? "Ask about your dataset or request mitigation strategies..."
                  : "Upload a dataset first to start asking questions..."
              }
              disabled={isLoading || !datasetId || apiKeyStatus === "invalid"}
              className="flex-1"
            />
            <Button
              onClick={sendMessage}
              disabled={isLoading || !input.trim() || !datasetId || apiKeyStatus === "invalid"}
              size="icon"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>

          {!datasetId && (
            <p className="text-sm text-muted-foreground text-center">
              Upload a dataset above to start chatting with the AI assistant.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
