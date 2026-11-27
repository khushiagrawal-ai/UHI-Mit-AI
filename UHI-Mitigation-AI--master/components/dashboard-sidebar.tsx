"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Map, BarChart3, Leaf, Lightbulb, Upload, FileText, Thermometer, Building, Bot, TrendingUp } from "lucide-react"

const sidebarItems = [
  { icon: Bot, label: "AI Assistant" },
  { icon: TrendingUp, label: "ML Performance" },
  { icon: Map, label: "Heat Map" },
  { icon: Thermometer, label: "Temperature Data" },
  { icon: Leaf, label: "Vegetation Coverage" },
  { icon: Building, label: "Urban Density" },
  { icon: Lightbulb, label: "Mitigation Strategies" },
  { icon: BarChart3, label: "Analytics" },
  { icon: Upload, label: "Data Upload" },
  { icon: FileText, label: "Reports" },
]

interface DashboardSidebarProps {
  activeSection: string
  onSectionChange: (section: string) => void
}

export function DashboardSidebar({ activeSection, onSectionChange }: DashboardSidebarProps) {
  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border">
      <div className="p-6">
        <div className="flex items-center space-x-2 mb-8">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
            <Thermometer className="h-5 w-5 text-accent-foreground" />
          </div>
          <span className="font-semibold text-sidebar-foreground">UHI Dashboard</span>
        </div>
        <nav className="space-y-2">
          {sidebarItems.map((item) => (
            <Button
              key={item.label}
              variant={activeSection === item.label ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start",
                activeSection === item.label && "bg-sidebar-accent text-sidebar-accent-foreground",
              )}
              onClick={() => onSectionChange(item.label)}
            >
              <item.icon className="mr-3 h-4 w-4" />
              {item.label}
            </Button>
          ))}
        </nav>
      </div>
    </aside>
  )
}
