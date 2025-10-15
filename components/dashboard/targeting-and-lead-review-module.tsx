"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, User, UserCheck, Check, Trash2, Settings } from 'lucide-react'
import { LeadSelectorModal } from "@/components/modals/lead-selector-modal"
import { LeadSearchAndDisplay } from "@/components/lead-search-and-display"
import type { Target as TargetType, Lead, User as UserType } from "@/app/page"

interface TargetingAndLeadReviewModuleProps {
  targets: TargetType[]
  setTargets: (targets: TargetType[]) => void
  leads: Lead[]
  setLeads: (leads: Lead[]) => void
  selectedLeads: Lead[]
  setSelectedLeads: (leads: Lead[]) => void
  userSummary: UserType
}

export function TargetingAndLeadReviewModule({
  targets,
  setTargets,
  leads,
  setLeads,
  selectedLeads,
  setSelectedLeads,
  userSummary,
}: TargetingAndLeadReviewModuleProps) {
  const [showLeadSelector, setShowLeadSelector] = useState(false)

  const handleSaveLeads = (updatedLeads: Lead[]) => {
    setLeads(updatedLeads)
    setSelectedLeads(
      selectedLeads.filter((selected) => updatedLeads.find((lead) => lead.linkedin_url === selected.linkedin_url)),
    )
  }

  const toggleLead = (lead: Lead) => {
    if (selectedLeads.find((l) => l.linkedin_url === lead.linkedin_url)) {
      setSelectedLeads(selectedLeads.filter((l) => l.linkedin_url !== lead.linkedin_url))
    } else {
      setSelectedLeads([...selectedLeads, lead])
    }
  }

  const deleteLead = (leadToDelete: Lead) => {
    setLeads(leads.filter((l) => l.linkedin_url !== leadToDelete.linkedin_url))
    setSelectedLeads(selectedLeads.filter((l) => l.linkedin_url !== leadToDelete.linkedin_url))
  }

  const isSelected = (lead: Lead) => selectedLeads.find((l) => l.linkedin_url === lead.linkedin_url)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white">Select Your Leads</h2>
        <p className="text-white/70 text-lg">
          Search LinkedIn profiles and choose your targets
        </p>
        <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30">
          Step 2 of 4
        </Badge>
      </div>

      {/* Lead Search Component */}
      <LeadSearchAndDisplay userSummary={userSummary} />

      {/* Manual Lead Entry */}
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="text-white text-xl flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Manual Lead Entry
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 mb-1">
                Add leads manually or import from other sources
              </p>
              <p className="text-white/50 text-sm">
                Current leads: {leads.length} | Selected: {selectedLeads.length}
              </p>
            </div>
            <Button
              onClick={() => setShowLeadSelector(true)}
              variant="outline"
              className="text-white border-white/30 hover:bg-white/10 bg-transparent"
            >
              <User className="h-4 w-4 mr-2" />
              Manage Leads
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Leads Display */}
      {leads.length > 0 && (
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-white" />
                <h3 className="text-white text-lg font-semibold">Current Leads ({leads.length})</h3>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-white/20 text-white border-white/30">
                  {selectedLeads.length} Selected
                </Badge>
                <Button
                  onClick={() => setShowLeadSelector(true)}
                  variant="outline"
                  size="sm"
                  className="text-white border-white/30 hover:bg-white/10 bg-transparent"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Manage
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {leads.map((lead, index) => (
                <div
                  key={lead.linkedin_url}
                  className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                    isSelected(lead)
                      ? "bg-white/20 border border-white/30"
                      : index % 2 === 0
                        ? "bg-white/5"
                        : "bg-white/10"
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-white">{lead.name}</h4>
                          <Badge className="bg-green-500/20 text-green-300 border-green-500/30 text-xs">
                            {lead.summary?.includes("n8n") ? "From Search" : "Manual"}
                          </Badge>
                        </div>
                        <p className="text-sm text-white/80">{lead.role}</p>
                        <p className="text-sm text-white/60">{lead.company}</p>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <a
                          href={lead.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
                        >
                          LinkedIn
                        </a>

                        <Button
                          onClick={() => toggleLead(lead)}
                          size="sm"
                          className={
                            isSelected(lead)
                              ? "bg-green-600 hover:bg-green-700 text-white"
                              : "bg-white/20 hover:bg-white/30 text-white border-white/30"
                          }
                        >
                          {isSelected(lead) ? (
                            <>
                              <Check className="h-3 w-3 mr-1" />
                              Selected
                            </>
                          ) : (
                            "Select"
                          )}
                        </Button>

                        <Button
                          onClick={() => deleteLead(lead)}
                          size="sm"
                          variant="outline"
                          className="text-red-400 border-red-400/30 hover:bg-red-400/10 bg-transparent"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <LeadSelectorModal
        isOpen={showLeadSelector}
        onClose={() => setShowLeadSelector(false)}
        existingLeads={leads}
        onSaveLeads={handleSaveLeads}
      />
    </div>
  )
}
