"use client"
import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Mail, Clock, Send, TrendingUp, CheckCircle2, XCircle, Linkedin } from "lucide-react"
import type { Lead } from "@/app/page"

interface LeadStatus {
  status: "sent" | "later" | "not_sent"
  leadName: string
  email: string
  timestamp?: string
  company?: string
}

export function AnalyticsTab() {
  const [searchFull, setSearchFull] = useState("")
  const [searchSent, setSearchSent] = useState("")
  const [searchLater, setSearchLater] = useState("")
  const [leadStatuses, setLeadStatuses] = useState<Record<string, LeadStatus>>({})
  const [allLeads, setAllLeads] = useState<Lead[]>([])

  // Load data from localStorage
  useEffect(() => {
    const statuses = JSON.parse(localStorage.getItem("leadStatuses") || "{}")
    console.log("[v0] Analytics: Loading lead statuses:", statuses)
    setLeadStatuses(statuses)

    const companies = JSON.parse(localStorage.getItem("companies") || "[]")
    console.log("[v0] Analytics: Loading companies:", companies)
    const leads: Lead[] = []
    companies.forEach((company: any) => {
      if (company.leads) {
        company.leads.forEach((lead: Lead) => {
          leads.push({
            ...lead,
            company: company.name,
            companyDomain: company.domain, // Add the domain from the company object
          })
        })
      }
    })
    console.log("[v0] Analytics: Total leads loaded:", leads.length)
    console.log("[v0] Analytics: Sample lead with domain:", leads[0])
    setAllLeads(leads)
  }, [])

  // Generate email function
  const generateEmail = (name: string, companyDomain?: string) => {
    if (!companyDomain) {
      const nameParts = name.toLowerCase().split(" ")
      return `${nameParts.join(".")}@company.com`
    }
    const nameParts = name.toLowerCase().split(" ")
    return `${nameParts.join(".")}@${companyDomain}`
  }

  // Calculate stats
  const stats = useMemo(() => {
    const total = allLeads.length
    const sent = Object.values(leadStatuses).filter((s) => s.status === "sent").length
    const later = Object.values(leadStatuses).filter((s) => s.status === "later").length
    const notSent = total - sent - later

    console.log("[v0] Analytics stats:", { total, sent, later, notSent })

    return {
      total,
      sent,
      later,
      notSent,
      sentPercent: total > 0 ? Math.round((sent / total) * 100) : 0,
      pendingPercent: total > 0 ? Math.round(((later + notSent) / total) * 100) : 0,
    }
  }, [allLeads, leadStatuses])

  // Filter functions
  const filterLeads = (leads: Lead[], search: string) => {
    if (!search) return leads
    const lower = search.toLowerCase()
    return leads.filter(
      (lead) =>
        lead.name.toLowerCase().includes(lower) ||
        lead.company?.toLowerCase().includes(lower) ||
        lead.role?.toLowerCase().includes(lower),
    )
  }

  const sentLeads = useMemo(() => {
    const filtered = allLeads.filter((lead) => {
      const email = generateEmail(lead.name, lead.companyDomain)
      const hasStatus = leadStatuses[email]?.status === "sent"
      if (hasStatus) {
        console.log("[v0] Analytics: Found sent lead:", lead.name, "email:", email)
      }
      return hasStatus
    })
    console.log("[v0] Analytics: Sent leads count:", filtered.length)
    return filtered
  }, [allLeads, leadStatuses])

  const laterLeads = useMemo(() => {
    const filtered = allLeads.filter((lead) => {
      const email = generateEmail(lead.name, lead.companyDomain)
      const hasStatus = leadStatuses[email]?.status === "later"
      if (hasStatus) {
        console.log("[v0] Analytics: Found later lead:", lead.name, "email:", email)
      }
      return hasStatus
    })
    console.log("[v0] Analytics: Later leads count:", filtered.length)
    return filtered
  }, [allLeads, leadStatuses])

  const getLeadStatus = (lead: Lead): "sent" | "later" | "not_sent" => {
    const email = generateEmail(lead.name, lead.companyDomain)
    return leadStatuses[email]?.status || "not_sent"
  }

  const handleMoveToSent = (lead: Lead) => {
    const email = generateEmail(lead.name, lead.companyDomain)
    const newStatuses = { ...leadStatuses }
    newStatuses[email] = {
      status: "sent",
      leadName: lead.name,
      email,
      timestamp: new Date().toISOString(),
      company: lead.company,
    }
    setLeadStatuses(newStatuses)
    localStorage.setItem("leadStatuses", JSON.stringify(newStatuses))
  }

  const handleRemoveFromLater = (lead: Lead) => {
    const email = generateEmail(lead.name, lead.companyDomain)
    const newStatuses = { ...leadStatuses }
    delete newStatuses[email]
    setLeadStatuses(newStatuses)
    localStorage.setItem("leadStatuses", JSON.stringify(newStatuses))
  }

  const createFollowUpLink = (lead: Lead) => {
    const email = generateEmail(lead.name, lead.companyDomain)
    const userData = JSON.parse(localStorage.getItem("userData") || "{}")
    const userName = userData.name || "Your Name"
    const firstName = lead.name.split(" ")[0]
    const company = lead.company || "the company"

    const subject = "Following up"
    const body = `Hi ${firstName},

Following up one last time in case my earlier note got buried — still very interested in your perspective on ${company}.

Appreciate any quick guidance when you have a moment.

Best,
${userName}`

    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const getInitials = (name: string) => {
    const parts = name.split(" ")
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-white/10 backdrop-blur-sm border-white/20 rounded-xl p-1">
          <TabsTrigger
            value="all"
            className="data-[state=active]:bg-purple-500/30 data-[state=active]:text-white text-white/60"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Full Database ({allLeads.length})
          </TabsTrigger>
          <TabsTrigger
            value="sent"
            className="data-[state=active]:bg-green-500/30 data-[state=active]:text-white text-white/60"
          >
            <Send className="h-4 w-4 mr-2" />
            Sent ({sentLeads.length})
          </TabsTrigger>
          <TabsTrigger
            value="later"
            className="data-[state=active]:bg-yellow-500/30 data-[state=active]:text-white text-white/60"
          >
            <Clock className="h-4 w-4 mr-2" />
            Finish Later ({laterLeads.length})
          </TabsTrigger>
        </TabsList>

        {/* Full Leads Database Tab */}
        <TabsContent value="all" className="mt-6">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl shadow-xl">
            <CardHeader>
              <CardTitle className="text-white inter-semibold text-xl">Full Leads Database</CardTitle>
              <div className="mt-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                  <Input
                    value={searchFull}
                    onChange={(e) => setSearchFull(e.target.value)}
                    placeholder="Search all leads..."
                    className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-2">
              {filterLeads(allLeads, searchFull).map((lead, idx) => {
                const status = getLeadStatus(lead)

                return (
                  <div
                    key={idx}
                    className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all"
                  >
                    {/* Avatar with initials */}
                    <div className="w-10 h-10 rounded-full bg-purple-500/30 flex items-center justify-center text-white font-semibold text-sm">
                      {getInitials(lead.name)}
                    </div>

                    {/* Lead info */}
                    <div className="flex-1">
                      <div className="text-white font-semibold inter-semibold">{lead.name}</div>
                      <div className="text-white/60 text-sm inter-regular">{lead.role}</div>
                    </div>

                    {/* Company indicator */}
                    <Badge variant="outline" className="bg-white/5 text-white/70 border-white/20">
                      {lead.company}
                    </Badge>

                    {/* Status badge with icon */}
                    <Badge
                      className={
                        status === "sent"
                          ? "bg-green-500/20 text-green-300 border-green-400/30 flex items-center gap-1"
                          : status === "later"
                            ? "bg-yellow-500/20 text-yellow-300 border-yellow-400/30 flex items-center gap-1"
                            : "bg-gray-500/20 text-gray-300 border-gray-400/30 flex items-center gap-1"
                      }
                    >
                      {status === "sent" ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          Sent
                        </>
                      ) : status === "later" ? (
                        <>
                          <Clock className="h-3 w-3" />
                          Later
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3" />
                          Not Sent
                        </>
                      )}
                    </Badge>

                    {/* View LinkedIn button */}
                    {lead.linkedin_url && (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="bg-[#0077B5]/20 text-[#0077B5] border-[#0077B5]/30 hover:bg-[#0077B5]/30"
                      >
                        <a href={lead.linkedin_url} target="_blank" rel="noopener noreferrer">
                          <Linkedin className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                )
              })}

              {filterLeads(allLeads, searchFull).length === 0 && (
                <div className="text-center py-8 text-white/60 inter-regular">No leads found.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sent Leads Tab */}
        <TabsContent value="sent" className="mt-6">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl shadow-xl">
            <CardHeader>
              <CardTitle className="text-white inter-semibold text-xl">Sent Leads</CardTitle>
              <div className="mt-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                  <Input
                    value={searchSent}
                    onChange={(e) => setSearchSent(e.target.value)}
                    placeholder="Search sent leads..."
                    className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-2">
              {filterLeads(sentLeads, searchSent).map((lead, idx) => {
                const email = generateEmail(lead.name, lead.companyDomain)

                return (
                  <div
                    key={idx}
                    className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all"
                  >
                    {/* Avatar with initials */}
                    <div className="w-10 h-10 rounded-full bg-green-500/30 flex items-center justify-center text-white font-semibold text-sm">
                      {getInitials(lead.name)}
                    </div>

                    {/* Lead info */}
                    <div className="flex-1">
                      <div className="text-white font-semibold inter-semibold">{lead.name}</div>
                      <div className="text-white/60 text-sm inter-regular">{lead.role}</div>
                    </div>

                    {/* Company indicator */}
                    <Badge variant="outline" className="bg-white/5 text-white/70 border-white/20">
                      {lead.company}
                    </Badge>

                    {/* Status badge */}
                    <Badge className="bg-green-500/20 text-green-300 border-green-400/30 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Sent
                    </Badge>

                    {/* Follow up button */}
                    <Button
                      asChild
                      size="sm"
                      className="bg-purple-500/20 text-purple-300 border border-purple-400/30 hover:bg-purple-500/30"
                    >
                      <a href={createFollowUpLink(lead)} target="_blank" rel="noopener noreferrer">
                        <Mail className="h-4 w-4 mr-2" />
                        Follow Up?
                      </a>
                    </Button>

                    {/* View LinkedIn button */}
                    {lead.linkedin_url && (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="bg-[#0077B5]/20 text-[#0077B5] border-[#0077B5]/30 hover:bg-[#0077B5]/30"
                      >
                        <a href={lead.linkedin_url} target="_blank" rel="noopener noreferrer">
                          <Linkedin className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                )
              })}

              {filterLeads(sentLeads, searchSent).length === 0 && (
                <div className="text-center py-8 text-white/60 inter-regular">No sent leads found.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Finish Later Tab */}
        <TabsContent value="later" className="mt-6">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl shadow-xl">
            <CardHeader>
              <CardTitle className="text-white inter-semibold text-xl">Finish Later</CardTitle>
              <div className="mt-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                  <Input
                    value={searchLater}
                    onChange={(e) => setSearchLater(e.target.value)}
                    placeholder="Search pending leads..."
                    className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-2">
              {filterLeads(laterLeads, searchLater).map((lead, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all"
                >
                  {/* Avatar with initials */}
                  <div className="w-10 h-10 rounded-full bg-yellow-500/30 flex items-center justify-center text-white font-semibold text-sm">
                    {getInitials(lead.name)}
                  </div>

                  {/* Lead info */}
                  <div className="flex-1">
                    <div className="text-white font-semibold inter-semibold">{lead.name}</div>
                    <div className="text-white/60 text-sm inter-regular">{lead.role}</div>
                  </div>

                  {/* Company indicator */}
                  <Badge variant="outline" className="bg-white/5 text-white/70 border-white/20">
                    {lead.company}
                  </Badge>

                  {/* Status badge */}
                  <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-400/30 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Later
                  </Badge>

                  {/* Action buttons */}
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleMoveToSent(lead)}
                      size="sm"
                      className="bg-green-500/20 text-green-300 border border-green-400/30 hover:bg-green-500/30"
                    >
                      Move to Sent
                    </Button>
                    <Button
                      onClick={() => handleRemoveFromLater(lead)}
                      size="sm"
                      variant="outline"
                      className="bg-red-500/20 text-red-300 border-red-400/30 hover:bg-red-500/30"
                    >
                      Remove
                    </Button>
                    {/* View LinkedIn button */}
                    {lead.linkedin_url && (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="bg-[#0077B5]/20 text-[#0077B5] border-[#0077B5]/30 hover:bg-[#0077B5]/30"
                      >
                        <a href={lead.linkedin_url} target="_blank" rel="noopener noreferrer">
                          <Linkedin className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              ))}

              {filterLeads(laterLeads, searchLater).length === 0 && (
                <div className="text-center py-8 text-white/60 inter-regular">No pending leads found.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
