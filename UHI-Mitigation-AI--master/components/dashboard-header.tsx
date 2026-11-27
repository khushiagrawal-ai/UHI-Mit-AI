"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Bell, Settings, User, MapPin, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface LocationSearchResult {
  location: string
  coordinates?: { lat: number; lng: number }
  climate_zone: string
  urban_characteristics: string[]
  uhi_risk_factors: string[]
  suggested_datasets: string[]
  mitigation_priorities: string[]
}

interface DashboardHeaderProps {
  onLocationSelected?: (locationData: LocationSearchResult) => void
  showOnlySearch?: boolean
}

const searchSuggestions = [
  "New York",
  "London",
  "Tokyo",
  "Singapore",
  "Mumbai",
  "Delhi",
  "Pune",
  "Bangalore",
  "Chennai",
  "Phoenix",
  "Los Angeles",
  "Dubai",
]

export function DashboardHeader({ onLocationSelected, showOnlySearch = false }: DashboardHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<LocationSearchResult | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([])

  useEffect(() => {
    if (searchQuery.length > 0) {
      const filtered = searchSuggestions.filter((suggestion) =>
        suggestion.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setFilteredSuggestions(filtered.slice(0, 5))
      setShowSuggestions(filtered.length > 0 && searchQuery.length > 1)
    } else {
      setShowSuggestions(false)
    }
  }, [searchQuery])

  const handleLocationSearch = async (query?: string) => {
    const searchTerm = query || searchQuery
    if (!searchTerm.trim()) return

    setIsSearching(true)
    setShowSuggestions(false)

    try {
      console.log("[v0] Starting location search for:", searchTerm)
      const response = await fetch("/api/search-location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchTerm }),
      })

      const data = await response.json()
      console.log("[v0] Location search response:", data)

      if (data.success) {
        setSearchResults(data.data)
        setShowResults(true)
        onLocationSelected?.(data.data)
        setSearchQuery(searchTerm)
      } else {
        console.error("[v0] Location search failed:", data.error)
      }
    } catch (error) {
      console.error("[v0] Location search failed:", error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLocationSearch()
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion)
    setShowSuggestions(false)
    handleLocationSearch(suggestion)
  }

  if (showOnlySearch) {
    return (
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Enter city name (e.g., New York, London, Tokyo)..."
            className="pl-10 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => searchQuery.length > 1 && setShowSuggestions(true)}
          />
          <Button
            size="sm"
            className="absolute right-1 top-1/2 transform -translate-y-1/2"
            onClick={handleLocationSearch}
            disabled={isSearching}
          >
            {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
          </Button>

          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-card border border-border rounded-md shadow-lg z-10 mt-1">
              {filteredSuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  className="w-full text-left px-3 py-2 hover:bg-muted transition-colors"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    {suggestion}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {showResults && searchResults && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {searchResults.location}
                </h3>
                <Button variant="ghost" size="sm" onClick={() => setShowResults(false)}>
                  ×
                </Button>
              </div>
              <div className="grid grid-cols-1 gap-4 text-sm">
                <div>
                  <p className="font-medium text-muted-foreground">Climate Zone</p>
                  <p className="capitalize">{searchResults.climate_zone}</p>
                </div>
                <div>
                  <p className="font-medium text-muted-foreground">Key Risk Factors</p>
                  <p>{searchResults.uhi_risk_factors.join(", ")}</p>
                </div>
                <div>
                  <p className="font-medium text-muted-foreground">Priority Mitigation Strategies</p>
                  <p>{searchResults.mitigation_priorities.join(", ")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-foreground">UHI Mitigation AI</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search locations for UHI analysis..."
              className="pl-10 w-80"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              onFocus={() => searchQuery.length > 1 && setShowSuggestions(true)}
            />
            <Button
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2"
              onClick={handleLocationSearch}
              disabled={isSearching}
            >
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
            </Button>

            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-card border border-border rounded-md shadow-lg z-10 mt-1">
                {filteredSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="w-full text-left px-3 py-2 hover:bg-muted transition-colors"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3 w-3 text-muted-foreground" />
                      {suggestion}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <User className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {showResults && searchResults && (
        <div className="mt-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {searchResults.location}
                </h3>
                <Button variant="ghost" size="sm" onClick={() => setShowResults(false)}>
                  ×
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="font-medium text-muted-foreground">Climate Zone</p>
                  <p className="capitalize">{searchResults.climate_zone}</p>
                </div>
                <div>
                  <p className="font-medium text-muted-foreground">Key Risk Factors</p>
                  <p>{searchResults.uhi_risk_factors.slice(0, 2).join(", ")}</p>
                </div>
                <div>
                  <p className="font-medium text-muted-foreground">Priority Strategies</p>
                  <p>{searchResults.mitigation_priorities.slice(0, 2).join(", ")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </header>
  )
}
