"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { UserCheck, Linkedin, Check, Trash2, Plus, Settings } from "lucide-react"
import { LeadSelectorModal } from "@/components/modals/lead-selector-modal"
import type { Lead } from "@/app/page"

interface LeadReviewModuleProps {
  leads: Lead[]
  setLeads: (leads: Lead[]) => void
  selectedLeads: Lead[]
  setSelectedLeads: (leads: Lead[]) => void
}

export function LeadReviewModule({ leads, setLeads, selectedLeads, setSelectedLeads }: LeadReviewModuleProps) {
  const [showLeadSelector, setShowLeadSelector] = useState(false)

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

  const handleSaveLeads = (updatedLeads: Lead[]) => {
    setLeads(updatedLeads)
    // Update selected leads to only include leads that still exist
    setSelectedLeads(
      selectedLeads.filter((selected) => updatedLeads.find((lead) => lead.linkedin_url === selected.linkedin_url)),
    )
  }

  const isSelected = (lead: Lead) => selectedLeads.find((l) => l.linkedin_url === lead.linkedin_url)

  const manualLeads = leads.filter((lead) => lead.role === "To be determined")
  const generatedLeads = leads.filter((lead) => lead.role !== "To be determined")

  return (
    <>
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
              <UserCheck className="h-5 w-5" />
              Lead Review
            </CardTitle>
            <Button
              onClick={() => setShowLeadSelector(true)}
              variant="outline"
              size="sm"
              className="text-white border-white/30 hover:bg-white/10 bg-transparent"
            >
              <Settings className="h-4 w-4 mr-2" />
              Manage Leads
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
              {leads.length} Total | {selectedLeads.length} Selected
            </Badge>
            {manualLeads.length > 0 && (
              <Badge variant="outline" className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30 text-xs">
                {manualLeads.length} Manual
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3 max-h-80 overflow-y-auto">
          {leads.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-white/60 inter-regular mb-4">No leads available.</p>
              <Button
                onClick={() => setShowLeadSelector(true)}
                variant="outline"
                className="text-white border-white/30 hover:bg-white/10 bg-transparent"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Leads Manually
              </Button>
            </div>
          ) : (
            leads.map((lead, index) => (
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
                        <h4 className="font-medium text-white inter-semibold">{lead.name}</h4>
                        {lead.role === "To be determined" && (
                          <Badge
                            variant="outline"
                            className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30 text-xs"
                          >
                            Manual
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-white/80 inter-regular">{lead.role}</p>
                      <p className="text-sm text-white/60 inter-regular">{lead.company}</p>
                      {lead.summary &&
                        lead.summary !== "Manually added lead - will be enriched during message generation" && (
                          <p className="text-xs text-white/50 inter-regular mt-1 line-clamp-1">{lead.summary}</p>
                        )}
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <a
                        href={lead.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300"
                      >
                        <Linkedin className="h-4 w-4" />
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
            ))
          )}
        </CardContent>
      </Card>

      <LeadSelectorModal
        isOpen={showLeadSelector}
        onClose={() => setShowLeadSelector(false)}
        existingLeads={leads}
        onSaveLeads={handleSaveLeads}
      />
    </>
  )
}
