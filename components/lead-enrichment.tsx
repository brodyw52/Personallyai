"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, UserCheck, Linkedin } from "lucide-react"
import type { User, Lead, FinalMessage, Target } from "@/app/page"

interface LeadEnrichmentProps {
  user: User
  target: Target
  keptLeads: Lead[]
  enrichedLeads: Lead[]
  setEnrichedLeads: (leads: Lead[]) => void
  setFinalMessages: (messages: FinalMessage[]) => void
  onNext: () => void
  onBack: () => void
}

export function LeadEnrichment({
  user,
  target,
  keptLeads,
  enrichedLeads,
  setEnrichedLeads,
  setFinalMessages,
  onNext,
  onBack,
}: LeadEnrichmentProps) {
  const [loading, setLoading] = useState(false)
  const [complete, setComplete] = useState(false)

  useEffect(() => {
    if (keptLeads.length > 0 && !complete) {
      handleEnrichment()
    }
  }, [keptLeads])

  const handleEnrichment = async () => {
    if (keptLeads.length === 0) return

    setLoading(true)
    try {
      // Extract just the LinkedIn URLs from the kept leads
      const linkedinUrls = keptLeads.map((lead) => lead.linkedin_url)

      const response = await fetch("/api/enrich-leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          linkedin_urls: linkedinUrls,
          user_summary: user.summary,
          end_goal: target.end_goal,
        }),
      })

      const data = await response.json()

      // n8n handles everything and returns final messages
      if (data.finalMessages) {
        setFinalMessages(data.finalMessages)
      }

      setComplete(true)
      // Automatically proceed to next step since n8n handled everything
      setTimeout(() => {
        onNext()
      }, 1000)
    } catch (error) {
      console.error("Error processing leads:", error)
      // For demo purposes, create mock final messages
      const mockMessages: FinalMessage[] = keptLeads.map((lead) => ({
        ...lead,
        message: `Hi ${lead.name},\n\nI hope this message finds you well. My name is ${user.name}, and I'm currently a student at ${user.school}.\n\n${user.summary}\n\nI noticed your background at ${lead.company} and your experience in ${lead.role}. ${lead.summary}\n\nI'd love to connect and learn more about your journey. Would you be open to a brief 15-minute call to share some insights about the industry?\n\nBest regards,\n${user.name}`,
      }))
      setFinalMessages(mockMessages)
      setComplete(true)
      setTimeout(() => {
        onNext()
      }, 1000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl flex items-center justify-center gap-2">
            <UserCheck className="h-6 w-6 text-purple-600" />
            Processing Your Leads
          </CardTitle>
          <CardDescription>We're enriching your selected leads and generating personalized messages</CardDescription>
        </CardHeader>
      </Card>

      {/* Processing Status */}
      <Card>
        <CardContent className="p-8 text-center">
          {loading ? (
            <>
              <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-purple-600" />
              <h3 className="text-lg font-semibold mb-2">Processing Your Leads...</h3>
              <p className="text-gray-600">
                We're enriching profiles and generating personalized messages for your {keptLeads.length} selected
                leads.
              </p>
            </>
          ) : complete ? (
            <>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserCheck className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-green-600">Processing Complete!</h3>
              <p className="text-gray-600">
                Successfully processed {keptLeads.length} leads. Redirecting to your messages...
              </p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold mb-2">Ready to Process</h3>
              <p className="text-gray-600">Click below to start processing your {keptLeads.length} selected leads.</p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Processing Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">What we're sending to n8n:</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium text-sm text-gray-700 mb-2">LinkedIn URLs ({keptLeads.length}):</h4>
            <div className="bg-gray-50 rounded-lg p-3 max-h-32 overflow-y-auto">
              {keptLeads.map((lead, index) => (
                <div key={index} className="text-sm text-gray-600 truncate">
                  {lead.linkedin_url}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium text-sm text-gray-700 mb-2">Your Professional Summary:</h4>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm text-gray-600">{user.summary}</p>
            </div>
          </div>

          {target.end_goal && (
            <div>
              <h4 className="font-medium text-sm text-gray-700 mb-2">End Goal:</h4>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm text-gray-600">{target.end_goal}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected URLs Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Selected LinkedIn Profiles ({keptLeads.length})</CardTitle>
          <CardDescription>These profiles will be sent for processing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {keptLeads.map((lead, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium">{lead.name}</p>
                  <p className="text-sm text-gray-600 truncate">{lead.linkedin_url}</p>
                </div>
                <a
                  href={lead.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-md transition-colors duration-200"
                >
                  <Linkedin className="h-3 w-3" />
                  <span>View</span>
                </a>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex gap-4">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1 bg-transparent" disabled={loading}>
          Back to Lead Selection
        </Button>
        {!complete && !loading && (
          <Button onClick={handleEnrichment} className="flex-1">
            Process Leads ({keptLeads.length})
          </Button>
        )}
      </div>
    </div>
  )
}
