"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BarChart3, HelpCircle, ExternalLink, TrendingUp } from "lucide-react"

interface SidebarProps {
  stats: {
    leadsSelected: number
    messagesSent: number
    targetsCreated: number
    enrichmentComplete: number
  }
}

export function Sidebar({ stats }: SidebarProps) {
  return (
    <div className="space-y-6">
      {/* Progress Tracker */}
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="text-white inter-semibold text-lg flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Progress Tracker
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-white/80 inter-regular text-sm">Targets Created</span>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                {stats.targetsCreated}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/80 inter-regular text-sm">Leads Selected</span>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                {stats.leadsSelected}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/80 inter-regular text-sm">Enriched</span>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                {stats.enrichmentComplete}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/80 inter-regular text-sm">Messages</span>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                {stats.messagesSent}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Email Gen Tracker */}
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="text-white inter-semibold text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Email Gen Tracker
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div>
              <p className="text-white/80 inter-regular text-sm">Total Generated</p>
              <p className="text-2xl font-bold text-white inter-bold">{stats.messagesSent}</p>
            </div>
            {stats.messagesSent > 0 && (
              <div>
                <p className="text-white/80 inter-regular text-sm">Latest Message</p>
                <p className="text-white/60 inter-regular text-xs truncate">
                  "Hi Sarah, I noticed your background at Google..."
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Help & Resources */}
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="text-white inter-semibold text-lg flex items-center gap-2">
            <HelpCircle className="h-5 w-5" />
            Help & Resources
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="ghost" className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10">
            <ExternalLink className="h-4 w-4 mr-2" />
            Use Cases
          </Button>
          <Button variant="ghost" className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10">
            <ExternalLink className="h-4 w-4 mr-2" />
            Video Guide
          </Button>
          <Button variant="ghost" className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10">
            <ExternalLink className="h-4 w-4 mr-2" />
            How It Works
          </Button>
          <Button variant="ghost" className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10">
            <ExternalLink className="h-4 w-4 mr-2" />
            Support Email
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
