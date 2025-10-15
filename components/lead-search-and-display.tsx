"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Loader2, MapPin, CheckCircle2, Sparkles } from "lucide-react"
import type { User as UserType } from "@/app/page"

interface Lead {
  id: string
  name: string
  title: string
  linkedin_url: string
  source: string
  index: number
}

interface LeadSearchAndDisplayProps {
  userSummary: UserType
}

export function LeadSearchAndDisplay({ userSummary }: LeadSearchAndDisplayProps) {
  const [company, setCompany] = useState("")
  const [roleKeywords, setRoleKeywords] = useState("")
  const [location, setLocation] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedLeads, setSelectedLeads] = useState<Lead[]>([])
  const [errorMessage, setErrorMessage] = useState("")

  const handleSearch = async () => {
    if (!company.trim() || !roleKeywords.trim()) {
      alert("Please enter both company and role keywords")
      return
    }

    console.log("🔍 Starting search...")
    setIsSearching(true)
    setErrorMessage("")
    setLeads([])
    setSelectedLeads([])

    try {
      const searchPayload = {
        school: userSummary.school,
        company: company,
        role: roleKeywords,
        location: location.trim() || undefined,
      }

      const response = await fetch("/api/process-leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(searchPayload),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Search failed")
      }

      if (result.success && result.leads && result.leads.length > 0) {
        setLeads(result.leads)
      } else {
        setErrorMessage("No leads found. Try different search criteria.")
      }
    } catch (error) {
      console.error("Search error:", error)
      setErrorMessage(error instanceof Error ? error.message : "Search failed")
    } finally {
      setIsSearching(false)
    }
  }

  const toggleLeadSelection = (lead: Lead) => {
    const isSelected = selectedLeads.some((l) => l.id === lead.id)
    if (isSelected) {
      setSelectedLeads(selectedLeads.filter((l) => l.id !== lead.id))
    } else {
      setSelectedLeads([...selectedLeads, lead])
    }
  }

  return (
    <div className="space-y-6">
      {/* MAIN SEARCH CARD */}
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="text-white text-2xl font-bold flex items-center gap-3">
            <Search className="h-8 w-8" />
            Find LinkedIn Leads
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* School Info */}
          <div className="bg-white/5 p-4 rounded-lg border border-white/10">
            <p className="text-white/60 text-sm mb-1">Searching alumni from:</p>
            <p className="text-white text-lg font-medium">{userSummary.school || "No school specified"}</p>
          </div>

          {/* Search Form */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-white font-semibold block mb-2">Company *</label>
                <Input
                  placeholder="Goldman Sachs, JPMorgan..."
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 h-12 text-base"
                />
              </div>
              <div>
                <label className="text-white font-semibold block mb-2">Role Keywords *</label>
                <Input
                  placeholder="investment banking, fintech..."
                  value={roleKeywords}
                  onChange={(e) => setRoleKeywords(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 h-12 text-base"
                />
              </div>
            </div>

            <div>
              <label className="text-white font-semibold block mb-2 flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Location (Optional)
              </label>
              <Input
                placeholder="New York, San Francisco..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 h-12 text-base"
              />
            </div>
          </div>

          {/* SEARCH BUTTON - HUGE AND PROMINENT */}
          <Button
            onClick={handleSearch}
            disabled={!company.trim() || !roleKeywords.trim() || isSearching}
            className="w-full h-16 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white text-xl font-bold"
          >
            {isSearching ? (
              <>
                <Loader2 className="h-8 w-8 mr-3 animate-spin" />
                Searching LinkedIn...
              </>
            ) : (
              <>
                <Search className="h-8 w-8 mr-3" />
                SEARCH LINKEDIN LEADS
              </>
            )}
          </Button>

          {/* Generate Button */}
          <Button
            onClick={() => console.log("Generate leads")}
            variant="outline"
            className="w-full h-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-400/50 text-white hover:bg-gradient-to-r hover:from-purple-500/30 hover:to-pink-500/30"
          >
            <Sparkles className="h-5 w-5 mr-2" />
            AI Generate Leads
          </Button>
        </CardContent>
      </Card>

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-300 p-4 rounded-lg">❌ {errorMessage}</div>
      )}

      {/* Success Message */}
      {leads.length > 0 && (
        <div className="bg-green-500/20 border border-green-500/30 text-green-300 p-4 rounded-lg">
          🎉 Found {leads.length} leads! Select the ones you want to contact.
        </div>
      )}

      {/* Leads Display */}
      {leads.length > 0 && (
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white text-xl">Leads Found ({leads.length})</CardTitle>
              <Badge className="bg-white/20 text-white border-white/30">{selectedLeads.length} Selected</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {leads.map((lead) => {
                const isSelected = selectedLeads.some((l) => l.id === lead.id)
                return (
                  <div
                    key={lead.id}
                    className={`flex items-center justify-between p-4 rounded-lg border ${
                      isSelected ? "bg-white/20 border-cyan-400/50" : "bg-white/5 border-white/10"
                    }`}
                  >
                    <div className="flex-1">
                      <h4 className="text-white font-semibold text-lg">{lead.name}</h4>
                      <p className="text-white/80 text-sm">{lead.title}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Button
                        onClick={() => window.open(lead.linkedin_url, "_blank")}
                        variant="outline"
                        className="bg-white/10 hover:bg-white/20 text-white border-white/30"
                      >
                        Review Lead
                      </Button>

                      <Button
                        onClick={() => toggleLeadSelection(lead)}
                        className={
                          isSelected
                            ? "bg-green-600 hover:bg-green-700 text-white"
                            : "bg-white/20 hover:bg-white/30 text-white"
                        }
                      >
                        {isSelected ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Selected
                          </>
                        ) : (
                          "Select"
                        )}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Selection Summary */}
      {selectedLeads.length > 0 && (
        <Card className="bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-cyan-500/30">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-white font-semibold text-lg">
                {selectedLeads.length} leads selected for outreach
              </span>
              <Badge className="bg-cyan-500/30 text-cyan-200 border-cyan-500/50">Ready for Next Step</Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
