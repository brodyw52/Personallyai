"use client"

import { useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sparkles, Loader2 } from "lucide-react"
import type { Lead } from "@/app/page"

interface EnrichmentCardProps {
  selectedLeads: Lead[]
  enrichedLeads: Lead[]
  setEnrichedLeads: (leads: Lead[]) => void
}

export function EnrichmentCard({ selectedLeads, enrichedLeads, setEnrichedLeads }: EnrichmentCardProps) {
  const [loading, setLoading] = useState(false)

  const handleEnrich = async () => {
    setLoading(true)
    // Simulate enrichment delay
    await new Promise((r) => setTimeout(r, 2000))
    setEnrichedLeads(selectedLeads) // mock: mark all as enriched
    setLoading(false)
  }

  return (
    <Card className="bg-white/10 backdrop-blur-sm border-white/20">
      <CardHeader>
        <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          Enrich Selected Leads
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-white/70 inter-regular">
          {enrichedLeads.length}/{selectedLeads.length} enriched
        </p>
        <Button
          onClick={handleEnrich}
          disabled={loading || selectedLeads.length === 0}
          className="w-full animated-bg text-white border-0"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enriching...
            </>
          ) : (
            "Enrich Selected"
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
