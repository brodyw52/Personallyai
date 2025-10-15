"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Send, AlertCircle, Check, Clock, Info } from "lucide-react"
import type { FinalMessage } from "@/app/page"

interface SendStepProps {
  messages: FinalMessage[]
}

export function SendStep({ messages }: SendStepProps) {
  // Track which messages have been actioned
  const [actionedMessages, setActionedMessages] = useState<Record<string, "sent" | "later">>({})

  const generateEmail = (name: string, companyDomain?: string) => {
    if (!companyDomain) {
      const nameParts = name.toLowerCase().split(" ")
      return `${nameParts.join(".")}@company.com`
    }
    const nameParts = name.toLowerCase().split(" ")
    return `${nameParts.join(".")}@${companyDomain}`
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const getPreview = (content: string) => {
    const collapsed = content.replace(/\s+/g, " ").trim()
    return collapsed.length > 80 ? collapsed.slice(0, 80) + "..." : collapsed
  }

  const encodeURIParam = (str: string) => {
    return encodeURIComponent(str)
  }

  const prepareBodyWithBreaks = (body: string) => {
    return body.replace(/\r?\n/g, "\n")
  }

  const createGmailLink = (email: string, subject: string, body: string) => {
    const bodyWithBreaks = prepareBodyWithBreaks(body)
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIParam(email)}&su=${encodeURIParam(subject)}&body=${encodeURIParam(bodyWithBreaks)}`
  }

  const createOutlookLink = (email: string, subject: string, body: string) => {
    const bodyWithBreaks = prepareBodyWithBreaks(body)
    return `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIParam(email)}&subject=${encodeURIParam(subject)}&body=${encodeURIParam(bodyWithBreaks)}`
  }

  const isValidMessage = (message: FinalMessage) => {
    return message.subject && message.content && message.lead?.name
  }

  // Load persisted statuses from localStorage on mount
  useEffect(() => {
    const leadStatuses = JSON.parse(localStorage.getItem("leadStatuses") || "{}")
    console.log("[v0] Loading lead statuses from localStorage:", leadStatuses)

    // Convert leadStatuses to actionedMessages format
    const restoredActions: Record<string, "sent" | "later"> = {}
    messages.forEach((message) => {
      const name = message.lead?.name || ""
      const email = generateEmail(name, message.lead?.companyDomain)
      const messageId = message.id || `msg-${messages.indexOf(message)}`

      if (leadStatuses[email]) {
        restoredActions[messageId] = leadStatuses[email].status
        console.log(`[v0] Restored status for ${name} (${messageId}): ${leadStatuses[email].status}`)
      }
    })

    setActionedMessages(restoredActions)
  }, [messages])

  useEffect(() => {
    console.log("[v0] SendStep: Received messages prop:", messages)
    console.log("[v0] SendStep: Messages count:", messages?.length || 0)
    if (messages && messages.length > 0) {
      console.log("[v0] SendStep: First message:", messages[0])
    }
  }, [messages])

  const handleMarkAsSent = (messageId: string, leadName: string, email: string) => {
    console.log(`[v0] Marking as sent: ${leadName} (${email})`)
    setActionedMessages((prev) => ({ ...prev, [messageId]: "sent" }))

    // Save to localStorage for analytics
    const leadStatuses = JSON.parse(localStorage.getItem("leadStatuses") || "{}")
    leadStatuses[email] = {
      status: "sent",
      leadName,
      email,
      timestamp: new Date().toISOString(),
    }
    localStorage.setItem("leadStatuses", JSON.stringify(leadStatuses))
    console.log("[v0] Saved to localStorage:", leadStatuses)
  }

  const handleFinishLater = (messageId: string, leadName: string, email: string) => {
    console.log(`[v0] Marking as finish later: ${leadName} (${email})`)
    setActionedMessages((prev) => ({ ...prev, [messageId]: "later" }))

    // Save to localStorage for analytics
    const leadStatuses = JSON.parse(localStorage.getItem("leadStatuses") || "{}")
    leadStatuses[email] = {
      status: "later",
      leadName,
      email,
      timestamp: new Date().toISOString(),
    }
    localStorage.setItem("leadStatuses", JSON.stringify(leadStatuses))
    console.log("[v0] Saved to localStorage:", leadStatuses)
  }

  if (!messages || messages.length === 0) {
    console.log("[v0] SendStep: No messages to display")
    return (
      <div className="space-y-6">
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl shadow-xl">
          <CardContent className="py-12">
            <div className="text-center">
              <Send className="h-16 w-16 text-white/40 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white inter-bold mb-2">No drafts generated.</h2>
              <p className="text-white/60 inter-regular">
                Go back to "Generate Drafts" to personalize messages for your leads.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  console.log("[v0] SendStep: Rendering", messages.length, "messages")

  return (
    <div className="space-y-6">
      <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
              <Send className="h-5 w-5 text-purple-400" />
              Ready to Send
            </CardTitle>
            <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 border-purple-400/30">
              {messages.length} draft{messages.length !== 1 ? "s" : ""}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <Alert className="bg-blue-500/10 border-blue-400/30 mb-4">
            <Info className="h-4 w-4 text-blue-400" />
            <AlertDescription className="text-blue-200 inter-regular text-sm ml-2">
              Pressing Gmail/Outlook will not send any emails, it will simply create a draft for you to review and send
              at your own pace.
            </AlertDescription>
          </Alert>

          {messages.map((message, index) => {
            const isValid = isValidMessage(message)
            const email = message.lead?.name ? generateEmail(message.lead.name, message.lead.companyDomain) : ""
            const subject = message.subject || ""
            const content = message.content || ""
            const name = message.lead?.name || "Unknown"
            const messageId = message.id || `msg-${index}`
            const actionStatus = actionedMessages[messageId]

            return (
              <div
                key={messageId}
                className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all shadow-md"
              >
                <div className="flex items-center gap-4">
                  {/* Avatar with initials */}
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-semibold inter-semibold text-sm">{getInitials(name)}</span>
                  </div>

                  {/* Lead info and preview */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-white inter-semibold truncate">{name}</h4>
                      {!isValid && (
                        <Badge variant="destructive" className="bg-red-500/20 text-red-300 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Missing data
                        </Badge>
                      )}
                      {actionStatus === "sent" && (
                        <Badge className="bg-green-500/20 text-green-300 border-green-400/30 text-xs">
                          <Check className="h-3 w-3 mr-1" />
                          Marked as Sent
                        </Badge>
                      )}
                      {actionStatus === "later" && (
                        <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-400/30 text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          Finish Later
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-white/60 inter-regular truncate mb-1">{email}</p>
                    <p className="text-xs text-white/50 inter-regular truncate">{getPreview(content)}</p>
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    {!actionStatus ? (
                      <>
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="bg-white/5 border-white/20 text-white hover:bg-white/10"
                          aria-label={`Review draft in Gmail for ${name}`}
                        >
                          <a href={createGmailLink(email, subject, content)} target="_blank" rel="noopener noreferrer">
                            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                              <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
                            </svg>
                            Gmail
                          </a>
                        </Button>

                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="bg-white/5 border-white/20 text-white hover:bg-white/10"
                          aria-label={`Review draft in Outlook for ${name}`}
                        >
                          <a
                            href={createOutlookLink(email, subject, content)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                              <path d="M24 7.387v9.226a.5.5 0 0 1-.5.5h-7.341a.5.5 0 0 1-.5-.5V7.387a.5.5 0 0 1 .5-.5H23.5a.5.5 0 0 1 .5.5zM13.659 17.113V6.887L.5 4.977v14.046l13.159-1.91zM7.08 14.3c-1.177 0-2.127-.95-2.127-2.127s.95-2.127 2.127-2.127 2.127.95 2.127 2.127S8.257 14.3 7.08 14.3z" />
                            </svg>
                            Outlook
                          </a>
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          onClick={() =>
                            setActionedMessages((prev) => {
                              const newState = { ...prev }
                              delete newState[messageId]
                              return newState
                            })
                          }
                          variant="outline"
                          size="sm"
                          className="bg-white/5 border-white/20 text-white hover:bg-white/10"
                        >
                          Send Again
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {!actionStatus && (
                  <div className="mt-3 pt-3 border-t border-white/10 flex gap-2">
                    <Button
                      onClick={() => handleMarkAsSent(messageId, name, email)}
                      size="sm"
                      className="flex-1 bg-green-500/20 text-green-300 border border-green-400/30 hover:bg-green-500/30"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Mark as Sent
                    </Button>
                    <Button
                      onClick={() => handleFinishLater(messageId, name, email)}
                      size="sm"
                      variant="outline"
                      className="flex-1 bg-yellow-500/20 text-yellow-300 border-yellow-400/30 hover:bg-yellow-500/30"
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      Finish Later
                    </Button>
                  </div>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
