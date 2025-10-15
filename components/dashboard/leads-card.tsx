"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { UserCheck } from "lucide-react"
import type { Lead } from "@/app/page"

interface LeadsCardProps {
  leads: Lead[]
  selectedLeads: Lead[]
  setSelectedLeads: (leads: Lead[]) => void
}

export function LeadsCard({ leads, selectedLeads, setSelectedLeads }: LeadsCardProps) {
  const toggleLead = (lead: Lead) => {
    if (selectedLeads.find((l) => l.linkedin_url === lead.linkedin_url)) {
      setSelectedLeads(selectedLeads.filter((l) => l.linkedin_url !== lead.linkedin_url))
    } else {
      setSelectedLeads([...selectedLeads, lead])
    }
  }

  return (
    <Card id="leads" className="bg-white/10 backdrop-blur-sm border-white/20">
      <CardHeader>
        <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
          <UserCheck className="h-5 w-5" />
          Lead Review
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 max-h-60 overflow-y-auto">
        {leads.length === 0 && <p className="text-white/60 inter-regular">No leads generated yet.</p>}
        {leads.map((lead) => (
          <div
            key={lead.linkedin_url}
            className={`flex items-center justify-between p-2 rounded-md ${
              selectedLeads.find((l) => l.linkedin_url === lead.linkedin_url) ? "bg-green-500/30" : "bg-white/5"
            }`}
          >
            <div>
              <p className="text-white inter-medium">{lead.name}</p>
              <p className="text-white/70 inter-regular text-xs">{lead.role}</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="text-white/80 hover:text-white"
              onClick={() => toggleLead(lead)}
            >
              {selectedLeads.find((l) => l.linkedin_url === lead.linkedin_url) ? (
                <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Kept</Badge>
              ) : (
                "Select"
              )}
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
