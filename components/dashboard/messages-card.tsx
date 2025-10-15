"use client"

import { useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Loader2 } from "lucide-react"
import type { Lead, FinalMessage, User as UserType } from "@/app/page"

interface MessagesCardProps {
  enrichedLeads: Lead[]
  messages: FinalMessage[]
  setMessages: (messages: FinalMessage[]) => void
  user: UserType
}

export function MessagesCard({ enrichedLeads, messages, setMessages, user }: MessagesCardProps) {
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    setLoading(true)
    // Mock message generation
    const newMessages: FinalMessage[] = enrichedLeads.map((lead) => ({
      ...lead,
      message: `Hi ${lead.name},\n\nI'm ${user.name} and I'd love to connect!`,
    }))
    await new Promise((r) => setTimeout(r, 1500))
    setMessages(newMessages)
    setLoading(false)
  }

  return (
    <Card id="messages" className="bg-white/10 backdrop-blur-sm border-white/20">
      <CardHeader>
        <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Message Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-white/70 inter-regular">
          {messages.length}/{enrichedLeads.length} messages created
        </p>
        <Button
          onClick={handleGenerate}
          disabled={loading || enrichedLeads.length === 0}
          className="w-full animated-bg text-white border-0"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            "Generate Messages"
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
