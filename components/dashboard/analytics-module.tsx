"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { BarChart3, Mail, Users, Search, Filter, CheckCircle, Clock, MessageSquare } from 'lucide-react'
import type { FinalMessage } from "@/app/page"

interface AnalyticsModuleProps {
  messages: FinalMessage[]
  analytics: {
    totalGenerated: number
    totalSent: number
    totalOpened: number
    totalReplied: number
    outreachHistory: any[]
  }
  setAnalytics: (analytics: any) => void
  // Add drafts prop to get accurate counts
  drafts?: Array<{
    linkedin_url: string
    name: string
    company?: string
    role: string
    email?: string
    subject?: string
    message: string
    isSent: boolean
    isDraft: boolean
    createdAt: Date
  }>
}

export function AnalyticsModule({ messages, analytics, setAnalytics, drafts = [] }: AnalyticsModuleProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<'all' | 'email' | 'linkedin' | 'sent' | 'pending'>('all')
  const [messageStatus, setMessageStatus] = useState<{
    [key: string]: { sent: boolean }
  }>({})

  // Combine messages and drafts for comprehensive analytics
  const allLeads = [
    ...messages.map(msg => ({ ...msg, isSent: false, isDraft: false })),
    ...drafts
  ]

  // Calculate stats from both messages and drafts
  const emailLeads = allLeads.filter(lead => lead.subject)
  const linkedinLeads = allLeads.filter(lead => !lead.subject)
  
  // Count sent emails and LinkedIn messages from drafts only (since only drafts can be marked as sent)
  const sentEmails = drafts.filter(draft => draft.subject && draft.isSent).length
  const sentLinkedin = drafts.filter(draft => !draft.subject && draft.isSent).length
  
  // Total sent from drafts
  const totalSent = sentEmails + sentLinkedin
  const totalPending = allLeads.length - totalSent

  // Filter all leads
  const filteredLeads = allLeads.filter(lead => {
    const matchesSearch = searchTerm === "" || 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.role.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = filterType === 'all' || 
      (filterType === 'email' && lead.subject) ||
      (filterType === 'linkedin' && !lead.subject) ||
      (filterType === 'sent' && lead.isSent) ||
      (filterType === 'pending' && !lead.isSent)
    
    return matchesSearch && matchesFilter
  })

  const toggleSentStatus = (leadId: string) => {
    // This would only work for drafts in the actual implementation
    // For messages, they would need to be converted to drafts first
    console.log('Toggle sent status for:', leadId)
  }

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-white inter-semibold text-sm flex items-center gap-2">
              <Mail className="h-4 w-4 text-purple-400" />
              Cold Emails Generated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white inter-bold">{emailLeads.length}</div>
            <p className="text-white/60 inter-regular text-xs mt-1">Sent: {sentEmails}</p>
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-white inter-semibold text-sm flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-400" />
              Connection Requests Generated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white inter-bold">{linkedinLeads.length}</div>
            <p className="text-white/60 inter-regular text-xs mt-1">Sent: {sentLinkedin}</p>
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-white inter-semibold text-sm flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-400" />
              Total Sent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white inter-bold">{totalSent}</div>
            <p className="text-white/60 inter-regular text-xs mt-1">Out of {allLeads.length} generated</p>
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-white inter-semibold text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-400" />
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white inter-bold">{totalPending}</div>
            <p className="text-white/60 inter-regular text-xs mt-1">Ready to send</p>
          </CardContent>
        </Card>
      </div>

      {/* Lead Status Tracking */}
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Lead Status Tracking
            </CardTitle>
          </div>
          <p className="text-white/60 inter-regular text-sm">Track the status of all your generated leads</p>
        </CardHeader>
        <CardContent>
          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
              <Input
                placeholder="Search by name, company, or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-white/60" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="bg-white/10 border border-white/20 text-white rounded px-3 py-2 text-sm focus:border-white/40 focus:outline-none"
              >
                <option value="all">All Leads</option>
                <option value="email">Email Only</option>
                <option value="linkedin">LinkedIn Only</option>
                <option value="sent">Sent Only</option>
                <option value="pending">Pending Only</option>
              </select>
            </div>
          </div>

          {filteredLeads.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-white/40 mx-auto mb-4" />
              <p className="text-white/60 inter-regular">No leads match your filters.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredLeads.map((lead) => {
                const isSent = lead.isSent || false
                const isRecruiter = lead.role.toLowerCase().includes("recruit")

                return (
                  <div key={lead.linkedin_url} className="bg-white/5 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-medium text-white inter-semibold">{lead.name}</h4>
                          <Badge
                            variant="secondary"
                            className={`text-xs ${
                              lead.subject
                                ? "bg-purple-500/20 text-purple-300"
                                : isRecruiter 
                                  ? "bg-blue-500/20 text-blue-300" 
                                  : "bg-green-500/20 text-green-300"
                            }`}
                          >
                            {lead.subject 
                              ? "Email" 
                              : isRecruiter 
                                ? "LinkedIn Recruiter" 
                                : "LinkedIn Connection"
                            }
                          </Badge>
                          <Badge className={`text-xs ${
                            isSent 
                              ? "bg-green-500/20 text-green-300" 
                              : "bg-yellow-500/20 text-yellow-300"
                          }`}>
                            {isSent ? (
                              <>
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Sent
                              </>
                            ) : (
                              <>
                                <Clock className="h-3 w-3 mr-1" />
                                Pending
                              </>
                            )}
                          </Badge>
                        </div>
                        <p className="text-white/70 inter-regular text-sm">{lead.role} at {lead.company}</p>
                        {lead.email && (
                          <p className="text-white/50 inter-regular text-xs font-mono mt-1">{lead.email}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-4">
                        {/* Only show toggle for drafts */}
                        {lead.isDraft && (
                          <button
                            onClick={() => toggleSentStatus(lead.linkedin_url)}
                            className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs transition-colors ${
                              isSent
                                ? "bg-green-500/20 text-green-300 border border-green-500/30 hover:bg-green-500/30"
                                : "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 hover:bg-yellow-500/30"
                            }`}
                          >
                            {isSent ? (
                              <>
                                <CheckCircle className="h-3 w-3" />
                                Sent
                              </>
                            ) : (
                              <>
                                <Clock className="h-3 w-3" />
                                Mark as Sent
                              </>
                            )}
                          </button>
                        )}
                        {!lead.isDraft && (
                          <div className="text-xs text-white/40 px-3 py-1">
                            Create draft to track
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
