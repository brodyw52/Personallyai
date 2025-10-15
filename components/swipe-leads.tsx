"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, X, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Lead } from "@/app/page"

interface SwipeLeadsProps {
  leads: Lead[]
  selectedLeads: Lead[]
  setSelectedLeads: (leads: Lead[]) => void
}

export function SwipeLeads({ leads, selectedLeads, setSelectedLeads }: SwipeLeadsProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const currentLead = leads[currentIndex]
  const isSelected = selectedLeads.some(lead => lead.linkedin_url === currentLead?.linkedin_url)

  const handleAccept = () => {
    if (currentLead && !isSelected) {
      setSelectedLeads([...selectedLeads, currentLead])
    }
    nextLead()
  }

  const handleReject = () => {
    if (currentLead && isSelected) {
      setSelectedLeads(selectedLeads.filter(lead => lead.linkedin_url !== currentLead.linkedin_url))
    }
    nextLead()
  }

  const nextLead = () => {
    if (currentIndex < leads.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const prevLead = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  if (leads.length === 0) {
    return (
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardContent className="p-8 text-center">
          <h3 className="text-white inter-semibold text-lg mb-2">No Leads to Review</h3>
          <p className="text-white/60 inter-regular">
            Search for leads first to start the review process.
          </p>
        </CardContent>
      </Card>
    )
  }

  if (!currentLead) {
    return (
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardContent className="p-8 text-center">
          <h3 className="text-white inter-semibold text-lg mb-2">Review Complete!</h3>
          <p className="text-white/60 inter-regular mb-4">
            You've reviewed all {leads.length} leads.
          </p>
          <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
            {selectedLeads.length} leads selected
          </Badge>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white inter-bold">Review Leads</h2>
          <p className="text-white/70 inter-regular">Swipe through your leads and select the ones to contact</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
            {currentIndex + 1} of {leads.length}
          </Badge>
          <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
            {selectedLeads.length} selected
          </Badge>
        </div>
      </div>

      <Card className="bg-white/10 backdrop-blur-sm border-white/20 max-w-2xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white inter-semibold text-xl">{currentLead.name}</CardTitle>
              <p className="text-white/80 inter-regular">{currentLead.role}</p>
              {currentLead.company && (
                <p className="text-white/60 inter-regular text-sm">at {currentLead.company}</p>
              )}
            </div>
            <a
              href={currentLead.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300"
            >
              <ExternalLink className="h-5 w-5" />
            </a>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentLead.summary && (
            <div className="bg-white/5 p-4 rounded-lg border border-white/10">
              <p className="text-white/80 inter-regular">{currentLead.summary}</p>
            </div>
          )}

          {currentLead.experience && (
            <div>
              <h4 className="text-white inter-semibold mb-2">Experience</h4>
              <p className="text-white/70 inter-regular text-sm">{currentLead.experience}</p>
            </div>
          )}

          {currentLead.education && (
            <div>
              <h4 className="text-white inter-semibold mb-2">Education</h4>
              <p className="text-white/70 inter-regular text-sm">{currentLead.education}</p>
            </div>
          )}

          <div className="flex items-center justify-center gap-4 pt-4">
            <Button
              onClick={prevLead}
              disabled={currentIndex === 0}
              variant="outline"
              size="lg"
              className="text-white border-white/30 hover:bg-white/10 bg-transparent"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            <Button
              onClick={handleReject}
              size="lg"
              className="bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30"
            >
              <X className="h-6 w-6" />
            </Button>

            <Button
              onClick={handleAccept}
              size="lg"
              className={`${
                isSelected
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30"
              }`}
            >
              <Heart className={`h-6 w-6 ${isSelected ? "fill-current" : ""}`} />
            </Button>

            <Button
              onClick={nextLead}
              disabled={currentIndex === leads.length - 1}
              variant="outline"
              size="lg"
              className="text-white border-white/30 hover:bg-white/10 bg-transparent"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          {isSelected && (
            <div className="text-center">
              <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                ✓ Selected for outreach
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
