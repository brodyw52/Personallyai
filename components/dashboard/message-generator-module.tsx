"use client"

import { useState } from "react"
import { SelectItem } from "@/components/ui/select"
import { Select, SelectTrigger, SelectValue, SelectContent } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  MessageSquare,
  Target,
  Users,
  Mail,
  Settings,
  Plus,
  Trash2,
  FileText,
  ArrowRight,
  X,
  Building2,
  Save,
  Loader2,
} from "lucide-react"
import type { Lead, FinalMessage, User as UserType } from "@/app/page"

interface MessageGeneratorModuleProps {
  selectedLeads: Lead[]
  userSummary: UserType
  userBio: string
  setUserBio: (bio: string) => void
  messages: FinalMessage[]
  setMessages: (messages: FinalMessage[]) => void
  onMessagesGenerated?: (messages: FinalMessage[]) => void
  leadData: any
  onBack: () => void
  onNext: () => void
  settingsMode?: boolean
}

const defaultTemplates = {
  recruiter: `Hey [First Name] — I came across your profile and saw you [insert specific insight]. I'm currently a student at [Your School] exploring [shared interest], and I'd love to connect!`,
  connection: `Hi [first name]! My name is [your name]. [piece of common ground] I'm applying for a [target role] at [company] and noticed you worked there. Do you mind me asking what you thought of the culture?`,
}

const defaultEmailTemplates = {
  recruiter: `Hi [Recruiter's Name],

I hope this email finds you well. My name is [Your Name], and I'm graduating from [University Name] with a degree in [Your Major] this [Graduation Month, Year]. I came across the [Job Position] at [Company Name] and it really caught my eye, especially since I've been passionate about [Industry/Field] and recently worked on [Brief Mention of a Relevant Project or Activity].

I've always admired [Company Name] for [Something Specific About The Company], and I'd love to learn more about how someone with my background might be a good fit. If you're open to it, I'd really appreciate any insight into the hiring process or early-career opportunities.

I've attached my resume for your review. Thank you so much for your time, and I look forward to hearing from you.

Best regards,
[Your Name]
[Your Email]
[Your Phone Number]`,
  connection: `Hi [First Name],

My name is [Your Name], and I'm a recent graduate from [University Name] with a degree in [Your Major]. [Piece of common ground and or compliment] I'm currently exploring opportunities in [Industry/Field] and noticed that you work at [Company Name], which is a company I really admire.

I'd love to learn more about your experience at [Company Name] and the culture there. If you have a few minutes for a brief call or coffee chat, I'd really appreciate any insights you could share about working there and potential opportunities for someone with my background.

Thank you so much for your time!

Best regards,
[Your Name]
[Your Email]
[Your Phone Number]`,
}

const defaultEmailSubjects = {
  recruiter: `[Shared Trait/Location/Reference] + [Relevant Role/Connection] + Reaching Out`,
  connection: `[Shared Trait/Location/Reference] + [Relevant Role/Connection] + Reaching Out`,
}

const networkingGoalOptions = [
  "internship opportunities",
  "industry connections",
  "just growing my network",
  "none of the above",
]

const defaultLinkedInConnectionRequest = `Hi [Name], I'm a [Your School] student interested in [Company] and would love to connect to learn more about your experience in [Role]. Thanks!`

export function MessageGeneratorModule({
  selectedLeads,
  userSummary,
  messages,
  setMessages,
  onMessagesGenerated,
  leadData,
  onBack,
  onNext,
  settingsMode = false,
}: MessageGeneratorModuleProps) {
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set())
  const [editingMessage, setEditingMessage] = useState<string | null>(null)
  const [editingSubject, setEditingSubject] = useState<string | null>(null)
  const [editingEmail, setEditingEmail] = useState<string | null>(null)
  const [editedContent, setEditedContent] = useState("")
  const [editedSubject, setEditedSubject] = useState("")
  const [editedEmail, setEditedEmail] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [networkingType, setNetworkingType] = useState<"linkedin" | "email">(settingsMode ? "linkedin" : "email")
  const [generatedMessage, setGeneratedMessage] = useState("")
  const [messageType, setMessageType] = useState("email")
  const [tone, setTone] = useState("professional")
  const [customPrompt, setCustomPrompt] = useState("")

  // Generation preferences modal state
  const [showGenerationModal, setShowGenerationModal] = useState(false)
  const [networkingGoal, setNetworkingGoal] = useState("")
  const [customGoal, setCustomGoal] = useState("")
  const [targetCompany, setTargetCompany] = useState("")

  // Template customization state
  const [showTemplateEditor, setShowTemplateEditor] = useState(false)
  const [recruiterTemplate, setRecruiterTemplate] = useState(defaultTemplates.recruiter)
  const [connectionTemplate, setConnectionTemplate] = useState(defaultTemplates.connection)
  const [linkedinConnectionRequest, setLinkedinConnectionRequest] = useState(defaultLinkedInConnectionRequest)
  const [emailRecruiterTemplate, setEmailRecruiterTemplate] = useState(defaultEmailTemplates.recruiter)
  const [emailConnectionTemplate, setEmailConnectionTemplate] = useState(defaultEmailTemplates.connection)
  const [emailRecruiterSubject, setEmailRecruiterSubject] = useState(defaultEmailSubjects.recruiter)
  const [emailConnectionSubject, setEmailConnectionSubject] = useState(defaultEmailSubjects.connection)
  const [tempRecruiterTemplate, setTempRecruiterTemplate] = useState(defaultTemplates.recruiter)
  const [tempConnectionTemplate, setTempConnectionTemplate] = useState(defaultTemplates.connection)
  const [tempLinkedinConnectionRequest, setTempLinkedinConnectionRequest] = useState(defaultLinkedInConnectionRequest)
  const [tempEmailRecruiterTemplate, setTempEmailRecruiterTemplate] = useState(defaultEmailTemplates.recruiter)
  const [tempEmailConnectionTemplate, setTempEmailConnectionTemplate] = useState(defaultEmailTemplates.connection)
  const [tempEmailRecruiterSubject, setTempEmailRecruiterSubject] = useState(defaultEmailSubjects.recruiter)
  const [tempEmailConnectionSubject, setTempEmailConnectionSubject] = useState(defaultEmailSubjects.connection)

  // Examples modal state
  const [showExamplesModal, setShowExamplesModal] = useState(false)
  const [subjectExamples, setSubjectExamples] = useState([
    "Fellow Goldman Alum Reaching Out",
    "Spotted You're in LA Too — Fellow Founder Reaching Out",
    "Neighbor in Palo Alto + Fellow Founder Reaching Out",
    "Follow Immigrant Founder Reaching Out",
    "Stanford MBA Dropout / Luka Fan Reaching Out",
    "Fellow Founder + YouTuber Reaching Out",
    "3yr Stripe Customer Reaching Out",
    "Fellow GTM Geek + Founder Reaching Out",
  ])
  const [tempSubjectExamples, setTempSubjectExamples] = useState([...subjectExamples])
  const [newExample, setNewExample] = useState("")

  const toggleExpanded = (linkedinUrl: string) => {
    const newExpanded = new Set(expandedCards)
    if (newExpanded.has(linkedinUrl)) {
      newExpanded.delete(linkedinUrl)
    } else {
      newExpanded.add(linkedinUrl)
    }
    setExpandedCards(newExpanded)
  }

  const openTemplateEditor = () => {
    setTempRecruiterTemplate(recruiterTemplate)
    setTempConnectionTemplate(connectionTemplate)
    setTempLinkedinConnectionRequest(linkedinConnectionRequest)
    setTempEmailRecruiterTemplate(emailRecruiterTemplate)
    setTempEmailConnectionTemplate(emailConnectionTemplate)
    setTempEmailRecruiterSubject(emailRecruiterSubject)
    setTempEmailConnectionSubject(emailConnectionSubject)
    setShowTemplateEditor(true)
  }

  const saveTemplates = () => {
    setRecruiterTemplate(tempRecruiterTemplate)
    setConnectionTemplate(tempConnectionTemplate)
    setLinkedinConnectionRequest(tempLinkedinConnectionRequest)
    setEmailRecruiterTemplate(tempEmailRecruiterTemplate)
    setEmailConnectionTemplate(tempEmailConnectionTemplate)
    setEmailRecruiterSubject(tempEmailRecruiterSubject)
    setEmailConnectionSubject(tempEmailConnectionSubject)
    setShowTemplateEditor(false)
  }

  const cancelTemplateEdit = () => {
    setTempRecruiterTemplate(recruiterTemplate)
    setTempConnectionTemplate(connectionTemplate)
    setTempLinkedinConnectionRequest(linkedinConnectionRequest)
    setTempEmailRecruiterTemplate(emailRecruiterTemplate)
    setTempEmailConnectionTemplate(emailConnectionTemplate)
    setTempEmailRecruiterSubject(emailRecruiterSubject)
    setTempEmailConnectionSubject(emailConnectionSubject)
    setShowTemplateEditor(false)
  }

  const resetTemplates = () => {
    if (networkingType === "linkedin") {
      setTempRecruiterTemplate(defaultTemplates.recruiter)
      setTempConnectionTemplate(defaultTemplates.connection)
    } else {
      setTempEmailRecruiterTemplate(defaultEmailTemplates.recruiter)
      setTempEmailConnectionTemplate(defaultEmailTemplates.connection)
      setTempEmailRecruiterSubject(defaultEmailSubjects.recruiter)
      setTempEmailConnectionSubject(defaultEmailSubjects.connection)
    }
  }

  const generateMessages = async () => {
    if (!userSummary.name || !userSummary.school || !userSummary.summary) {
      alert("Please complete your profile information first")
      return
    }

    if (selectedLeads.length === 0) {
      alert("Please select at least one lead to generate messages")
      return
    }

    // Validate generation preferences
    if (!networkingGoal) {
      alert("Please select your networking goal")
      return
    }

    if (networkingGoal === "none of the above" && !customGoal.trim()) {
      alert("Please specify your custom networking goal")
      return
    }

    if (!targetCompany.trim()) {
      alert("Please specify a target company")
      return
    }

    setIsGenerating(true)
    setShowGenerationModal(false)

    try {
      const templates =
        networkingType === "linkedin"
          ? { recruiter: recruiterTemplate, connection: connectionTemplate }
          : {
              recruiter: emailRecruiterTemplate,
              connection: emailConnectionTemplate,
              recruiterSubject: emailRecruiterSubject,
              connectionSubject: emailConnectionSubject,
            }

      const finalGoal = networkingGoal === "none of the above" ? customGoal : networkingGoal

      console.log("[v0] Sending to webhook - networkingType:", networkingType)
      console.log("[v0] Sending to webhook - templates:", templates)

      const response = await fetch("/api/generate-messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          selectedLeads: selectedLeads,
          userSummary: {
            name: userSummary.name,
            school: userSummary.school,
            summary: userSummary.summary,
          },
          messageTemplates: templates,
          networkingType: networkingType,
          subjectExamples: networkingType === "email" ? subjectExamples : undefined,
          networkingGoal: finalGoal,
          targetCompany: targetCompany,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log("API Response:", data)

      if (data.messages && Array.isArray(data.messages)) {
        console.log("Processing messages from n8n:", data.messages)

        const formattedMessages: FinalMessage[] = data.messages.map((msg: any, index: number) => {
          const emailMatch = msg.content?.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/)
          const extractedEmail = emailMatch ? emailMatch[1] : null

          const base: FinalMessage = {
            ...selectedLeads[index],
            message: msg.content || msg.message || "Generated message content",
            email:
              extractedEmail ||
              `${selectedLeads[index].name.toLowerCase().replace(/\s+/g, ".")}@${selectedLeads[index].company?.toLowerCase().replace(/\s+/g, "")}.com`,
          }

          if (networkingType === "email") {
            return {
              ...base,
              subject: msg.subject || `Regarding opportunities at ${selectedLeads[index].company}`,
            }
          }

          // LinkedIn: do not include subject
          return base
        })

        console.log("All formatted messages:", formattedMessages)
        setMessages(formattedMessages)

        // Route to Send Messages step
        if (onMessagesGenerated) {
          onMessagesGenerated(formattedMessages)
        }
      } else {
        console.log("No messages from n8n, using fallback")
        // Fallback mock messages
        const mockMessages: FinalMessage[] = selectedLeads.map((lead) => {
          const isRecruiter = lead.role.toLowerCase().includes("recruit")

          if (networkingType === "linkedin") {
            const template = isRecruiter ? recruiterTemplate : connectionTemplate
            return {
              ...lead,
              message: `${template}

(This would be personalized by n8n with actual data)`,
              email: `${lead.name.toLowerCase().replace(/\s+/g, ".")}@${lead.company?.toLowerCase().replace(/\s+/g, "")}.com`,
            }
          } else {
            const template = isRecruiter ? emailRecruiterTemplate : emailConnectionTemplate
            const subject = isRecruiter ? emailRecruiterSubject : emailConnectionSubject
            return {
              ...lead,
              message: `${template}

(This would be personalized by n8n with actual data)`,
              email: `${lead.name.toLowerCase().replace(/\s+/g, ".")}@${lead.company?.toLowerCase().replace(/\s+/g, "")}.com`,
              subject,
            }
          }
        })
        console.log("Mock messages:", mockMessages)
        setMessages(mockMessages)

        // Route to Send Messages step
        if (onMessagesGenerated) {
          onMessagesGenerated(mockMessages)
        }
      }

      // Auto-expand first two cards
      const firstTwo = new Set(selectedLeads.slice(0, 2).map((lead) => lead.linkedin_url))
      setExpandedCards(firstTwo)
    } catch (error) {
      console.error("Error generating messages:", error)
      // Fallback mock messages
      const mockMessages: FinalMessage[] = selectedLeads.map((lead) => {
        const isRecruiter = lead.role.toLowerCase().includes("recruit")

        if (networkingType === "linkedin") {
          const template = isRecruiter ? recruiterTemplate : connectionTemplate
          return {
            ...lead,
            message: `${template}

(This would be personalized by n8n with actual data)`,
            email: `${lead.name.toLowerCase().replace(/\s+/g, ".")}@${lead.company?.toLowerCase().replace(/\s+/g, "")}.com`,
          }
        } else {
          const template = isRecruiter ? emailRecruiterTemplate : emailConnectionTemplate
          const subject = isRecruiter ? emailRecruiterSubject : emailConnectionSubject
          return {
            ...lead,
            message: `${template}

(This would be personalized by n8n with actual data)`,
            email: `${lead.name.toLowerCase().replace(/\s+/g, ".")}@${lead.company?.toLowerCase().replace(/\s+/g, "")}.com`,
            subject,
          }
        }
      })
      console.log("Error fallback messages:", mockMessages)
      setMessages(mockMessages)

      // Route to Send Messages step
      if (onMessagesGenerated) {
        onMessagesGenerated(mockMessages)
      }
    } finally {
      setIsGenerating(false)
    }
  }

  const regenerateMessage = async (lead: Lead) => {
    setRegeneratingId(lead.linkedin_url)

    try {
      const templates =
        networkingType === "linkedin"
          ? { recruiter: recruiterTemplate, connection: connectionTemplate }
          : {
              recruiter: emailRecruiterTemplate,
              connection: emailConnectionTemplate,
              recruiterSubject: emailRecruiterSubject,
              connectionSubject: emailConnectionSubject,
            }

      const response = await fetch("/api/generate-messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          selectedLeads: [lead],
          userSummary: {
            name: userSummary.name,
            school: userSummary.school,
            summary: userSummary.summary,
          },
          messageTemplates: templates,
          networkingType: networkingType,
          subjectExamples: networkingType === "email" ? subjectExamples : undefined,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.messages && data.messages[0]) {
          const emailMatch = data.messages[0].content?.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/)
          const extractedEmail = emailMatch ? emailMatch[1] : null

          const updatedMessages = messages.map((msg) => {
            if (msg.linkedin_url !== lead.linkedin_url) return msg
            const nextMsg: FinalMessage = {
              ...msg,
              message: data.messages[0].content || data.messages[0].message || msg.message,
              email: extractedEmail || msg.email,
            }
            // Only attach subject for email networking
            if (networkingType === "email") {
              nextMsg.subject = data.messages[0].subject || msg.subject
            } else {
              // ensure no subject for LinkedIn
              if ("subject" in nextMsg) delete (nextMsg as any).subject
            }
            return nextMsg
          })
          setMessages(updatedMessages)
        }
      } else {
        throw new Error("Regeneration failed")
      }
    } catch (error) {
      console.error("Regeneration failed:", error)
      const isRecruiter = lead.role.toLowerCase().includes("recruit")

      if (networkingType === "linkedin") {
        const template = isRecruiter ? recruiterTemplate : connectionTemplate
        const updatedMessages = messages.map((msg) =>
          msg.linkedin_url === lead.linkedin_url
            ? {
                ...msg,
                message: `Regenerated LinkedIn message:\n\n${template}\n\n(This would be personalized by n8n)`,
              }
            : msg,
        )
        setMessages(updatedMessages)
      } else {
        const template = isRecruiter ? emailRecruiterTemplate : emailConnectionTemplate
        const subject = isRecruiter ? emailRecruiterSubject : emailConnectionSubject
        const updatedMessages = messages.map((msg) =>
          msg.linkedin_url === lead.linkedin_url
            ? {
                ...msg,
                message: `Regenerated email message:\n\n${template}\n\n(This would be personalized by n8n)`,
                subject: subject,
              }
            : msg,
        )
        setMessages(updatedMessages)
      }
    } finally {
      setRegeneratingId(null)
    }
  }

  const copyMessage = async (message: string, id: string) => {
    await navigator.clipboard.writeText(message)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const canGenerate = selectedLeads.length > 0 && userSummary.name && userSummary.school && userSummary.summary

  const currentTemplates =
    networkingType === "linkedin"
      ? { recruiter: recruiterTemplate, connection: connectionTemplate }
      : { recruiter: emailRecruiterTemplate, connection: emailConnectionTemplate }

  // Character count functions
  const getCharacterCount = (text: string) => text.length
  const getLinkedInCharacterLimit = () => 200 // Updated to 200 characters

  const openExamplesModal = () => {
    setTempSubjectExamples([...subjectExamples])
    setNewExample("")
    setShowExamplesModal(true)
  }

  const saveExamples = () => {
    setSubjectExamples([...tempSubjectExamples])
    setShowExamplesModal(false)
  }

  const cancelExamplesEdit = () => {
    setTempSubjectExamples([...subjectExamples])
    setNewExample("")
    setShowExamplesModal(false)
  }

  const addExample = () => {
    if (newExample.trim()) {
      setTempSubjectExamples([...tempSubjectExamples, newExample.trim()])
      setNewExample("")
    }
  }

  const removeExample = (index: number) => {
    setTempSubjectExamples(tempSubjectExamples.filter((_, i) => i !== index))
  }

  const editExample = (index: number, newValue: string) => {
    const updated = [...tempSubjectExamples]
    updated[index] = newValue
    setTempSubjectExamples(updated)
  }

  const openGenerationModal = () => {
    setShowGenerationModal(true)
  }

  const closeGenerationModal = () => {
    setShowGenerationModal(false)
  }

  return (
    <div className="space-y-6">
      {/* Networking Type Selection - Show prominently in settings mode */}
      {settingsMode && (
        <div className="mb-6 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6">
          <h3 className="text-white inter-semibold text-lg mb-4">Template Type</h3>
          <p className="text-white/70 inter-regular text-sm mb-4">
            Choose which templates to customize. You can switch between LinkedIn and Email templates.
          </p>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setNetworkingType("linkedin")}
              variant={networkingType === "linkedin" ? "default" : "outline"}
              size="sm"
              className={
                networkingType === "linkedin"
                  ? "animated-bg text-white border-0"
                  : "text-white border-white/30 hover:bg-white/10 bg-transparent"
              }
            >
              <Users className="h-4 w-4 mr-2" />
              LinkedIn Templates
            </Button>
            <Button
              onClick={() => setNetworkingType("email")}
              variant={networkingType === "email" ? "default" : "outline"}
              size="sm"
              className={
                networkingType === "email"
                  ? "animated-bg text-white border-0"
                  : "text-white border-white/30 hover:bg-white/10 bg-transparent"
              }
            >
              <Mail className="h-4 w-4 mr-2" />
              Email Templates
            </Button>
          </div>
        </div>
      )}

      {!settingsMode && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white inter-semibold text-sm">Choose Networking Method:</h3>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => setNetworkingType("email")}
                  variant={networkingType === "email" ? "default" : "outline"}
                  size="sm"
                  className={
                    networkingType === "email"
                      ? "animated-bg text-white border-0"
                      : "text-white border-white/30 hover:bg-white/10 bg-transparent"
                  }
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Cold Email Networking
                </Button>
                <Button
                  onClick={() => setNetworkingType("linkedin")}
                  variant={networkingType === "linkedin" ? "default" : "outline"}
                  size="sm"
                  className={
                    networkingType === "linkedin"
                      ? "animated-bg text-white border-0"
                      : "text-white border-white/30 hover:bg-white/10 bg-transparent"
                  }
                >
                  <Users className="h-4 w-4 mr-2" />
                  LinkedIn Networking
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {settingsMode && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white inter-bold mb-2">Customize Outreach Templates</h2>
          <p className="text-white/70 inter-regular">
            Customize your LinkedIn and email templates to match your personal style and goals
          </p>
        </div>
      )}

      {/* Template Customization Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-white inter-semibold text-sm mb-1">
              {networkingType === "linkedin" ? "LinkedIn" : "Email"} Templates
            </h3>
            <p className="text-white/60 inter-regular text-xs">
              AI automatically chooses the right template based on whether you're reaching out to recruiters or other
              connections
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={openTemplateEditor}
              variant="outline"
              size="sm"
              className="text-white border-white/30 hover:bg-white/10 bg-transparent"
            >
              <Settings className="h-4 w-4 mr-2" />
              Customize Templates
            </Button>
          </div>
        </div>

        {networkingType === "linkedin" && (
          <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-4 w-4 text-blue-400" />
              <h4 className="text-white inter-semibold text-sm">LinkedIn Connection Requests</h4>
            </div>
            <p className="text-white/70 inter-regular text-xs">
              These templates will be used for LinkedIn connection requests. Keep them under 200 characters for best
              results.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4 text-blue-400" />
              <h4 className="text-white inter-semibold text-sm">
                {networkingType === "linkedin" ? "LinkedIn Message - Recruiter" : "Email - Recruiter"}
              </h4>
            </div>
            <div className="bg-black/20 p-2 rounded text-xs text-white/80 font-mono max-h-20 overflow-hidden">
              {currentTemplates.recruiter.substring(0, 120)}...
            </div>
            {networkingType === "linkedin" && (
              <div
                className={`mt-2 text-xs ${
                  getCharacterCount(currentTemplates.recruiter) > getLinkedInCharacterLimit()
                    ? "text-red-400"
                    : "text-white/60"
                }`}
              >
                {getCharacterCount(currentTemplates.recruiter)}/{getLinkedInCharacterLimit()} characters
              </div>
            )}
          </div>

          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4 text-green-400" />
              <h4 className="text-white inter-semibold text-sm">
                {networkingType === "linkedin" ? "LinkedIn Message - Connection" : "Email - Connection"}
              </h4>
            </div>
            <div className="bg-black/20 p-2 rounded text-xs text-white/80 font-mono max-h-20 overflow-hidden">
              {currentTemplates.connection.substring(0, 120)}...
            </div>
            {networkingType === "linkedin" && (
              <div
                className={`mt-2 text-xs ${
                  getCharacterCount(currentTemplates.connection) > getLinkedInCharacterLimit()
                    ? "text-red-400"
                    : "text-white/60"
                }`}
              >
                {getCharacterCount(currentTemplates.connection)}/{getLinkedInCharacterLimit()} characters
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Template Editor Modal/Expandable */}
      {showTemplateEditor && (
        <div className="mb-6 bg-white/5 border border-white/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white inter-semibold text-lg">
              Customize Your {networkingType === "linkedin" ? "LinkedIn" : "Email"} Templates
            </h3>
            <Button
              onClick={cancelTemplateEdit}
              variant="ghost"
              size="sm"
              className="text-white/80 hover:text-white hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-6">
            {networkingType === "linkedin" && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-white inter-semibold text-sm flex items-center gap-2">
                    <Users className="h-4 w-4 text-purple-400" />
                    LinkedIn Connection Request
                  </label>
                  <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 text-xs">
                    Connection requests only
                  </Badge>
                </div>

                <Textarea
                  value={tempLinkedinConnectionRequest}
                  onChange={(e) => setTempLinkedinConnectionRequest(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40 resize-none font-mono text-sm"
                  rows={3}
                  placeholder="Short template for LinkedIn connection requests (under 200 characters)..."
                />
                <div className="mt-2 flex items-center justify-between">
                  <div
                    className={`text-xs ${
                      getCharacterCount(tempLinkedinConnectionRequest) > 200 ? "text-red-400" : "text-white/60"
                    }`}
                  >
                    {getCharacterCount(tempLinkedinConnectionRequest)}/200 characters
                  </div>
                  {getCharacterCount(tempLinkedinConnectionRequest) > 200 && (
                    <div className="text-xs text-red-400">
                      Exceeds LinkedIn connection request limit by{" "}
                      {getCharacterCount(tempLinkedinConnectionRequest) - 200}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Recruiter Template Editor */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-white inter-semibold text-sm flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-400" />
                  {networkingType === "linkedin" ? "LinkedIn Message - Recruiter" : "Email - Recruiter"}
                </label>
                <Badge variant="secondary" className="bg-blue-500/20 text-blue-300 text-xs">
                  For recruiters & HR
                </Badge>
              </div>

              {networkingType === "email" && (
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-white inter-semibold text-xs">Subject Line</label>
                    <Button
                      onClick={openExamplesModal}
                      variant="outline"
                      size="sm"
                      className="text-white border-white/30 hover:bg-white/10 bg-transparent text-xs px-2 py-1"
                    >
                      <FileText className="h-3 w-3 mr-1" />
                      Examples
                    </Button>
                  </div>
                  <Input
                    value={tempEmailRecruiterSubject}
                    onChange={(e) => setTempEmailRecruiterSubject(e.target.value)}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40 text-sm"
                    placeholder="[Shared Trait/Location/Reference] + [Relevant Role/Connection] + Reaching Out"
                  />
                </div>
              )}

              <Textarea
                value={networkingType === "linkedin" ? tempRecruiterTemplate : tempEmailRecruiterTemplate}
                onChange={(e) =>
                  networkingType === "linkedin"
                    ? setTempRecruiterTemplate(e.target.value)
                    : setTempEmailRecruiterTemplate(e.target.value)
                }
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40 resize-none font-mono text-sm"
                rows={networkingType === "email" ? 12 : 6}
                placeholder={`Template for reaching out to recruiters via ${networkingType}...`}
              />
              {networkingType === "linkedin" && (
                <div className="mt-2 flex items-center justify-between">
                  <div
                    className={`text-xs ${
                      getCharacterCount(tempRecruiterTemplate) > getLinkedInCharacterLimit()
                        ? "text-red-400"
                        : "text-white/60"
                    }`}
                  >
                    {getCharacterCount(tempRecruiterTemplate)}/{getLinkedInCharacterLimit()} characters
                  </div>
                  {getCharacterCount(tempRecruiterTemplate) > getLinkedInCharacterLimit() && (
                    <div className="text-xs text-red-400">
                      Exceeds LinkedIn limit by {getCharacterCount(tempRecruiterTemplate) - getLinkedInCharacterLimit()}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Connection Template Editor */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-white inter-semibold text-sm flex items-center gap-2">
                  <FileText className="h-4 w-4 text-green-400" />
                  {networkingType === "linkedin" ? "LinkedIn Message - Connection" : "Email - Connection"}
                </label>
                <Badge variant="secondary" className="bg-green-500/20 text-green-300 text-xs">
                  For other connections
                </Badge>
              </div>

              {networkingType === "email" && (
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-white inter-semibold text-xs">Subject Line</label>
                    <Button
                      onClick={openExamplesModal}
                      variant="outline"
                      size="sm"
                      className="text-white border-white/30 hover:bg-white/10 bg-transparent text-xs px-2 py-1"
                    >
                      <FileText className="h-3 w-3 mr-1" />
                      Examples
                    </Button>
                  </div>
                  <Input
                    value={tempEmailConnectionSubject}
                    onChange={(e) => setTempEmailConnectionSubject(e.target.value)}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40 text-sm"
                    placeholder="[Shared Trait/Location/Reference] + [Relevant Role/Connection] + Reaching Out"
                  />
                </div>
              )}

              <Textarea
                value={networkingType === "linkedin" ? tempConnectionTemplate : tempEmailConnectionTemplate}
                onChange={(e) =>
                  networkingType === "linkedin"
                    ? setTempConnectionTemplate(e.target.value)
                    : setTempEmailConnectionTemplate(e.target.value)
                }
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40 resize-none font-mono text-sm"
                rows={networkingType === "email" ? 10 : 6}
                placeholder={`Template for reaching out to other connections via ${networkingType}...`}
              />
              {networkingType === "linkedin" && (
                <div className="mt-2 flex items-center justify-between">
                  <div
                    className={`text-xs ${
                      getCharacterCount(tempConnectionTemplate) > getLinkedInCharacterLimit()
                        ? "text-red-400"
                        : "text-white/60"
                    }`}
                  >
                    {getCharacterCount(tempConnectionTemplate)}/{getLinkedInCharacterLimit()} characters
                  </div>
                  {getCharacterCount(tempConnectionTemplate) > getLinkedInCharacterLimit() && (
                    <div className="text-xs text-red-400">
                      Exceeds LinkedIn limit by{" "}
                      {getCharacterCount(tempConnectionTemplate) - getLinkedInCharacterLimit()}
                    </div>
                  )}
                </div>
              )}
            </div>

            <p className="text-white/50 inter-regular text-xs">
              Use placeholders like [Name], [Company], [Your Name], etc. The AI will automatically replace these with
              actual data from LinkedIn profiles and your information.
              {networkingType === "linkedin" && " LinkedIn messages have a 200 character limit."}
            </p>

            {/* Template Editor Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  onClick={resetTemplates}
                  variant="outline"
                  size="sm"
                  className="text-white border-white/30 hover:bg-white/10 bg-transparent"
                >
                  Reset to Defaults
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={cancelTemplateEdit}
                  variant="outline"
                  className="text-white border-white/30 hover:bg-white/10 bg-transparent"
                >
                  Cancel
                </Button>
                <Button onClick={saveTemplates} className="animated-bg text-white border-0">
                  <Save className="h-4 w-4 mr-2" />
                  Save Templates
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedLeads.length === 0 && !settingsMode ? (
        <p className="text-white/60 inter-regular text-center py-8">Select leads to generate messages.</p>
      ) : (
        <div className="text-center py-8">
          {!settingsMode && (
            <Button
              onClick={openGenerationModal}
              disabled={!canGenerate || isGenerating}
              className="animated-bg text-white border-0 inter-semibold"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating Messages...
                </>
              ) : (
                <>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Generate {networkingType === "linkedin" ? "LinkedIn" : "Email"} Messages for {selectedLeads.length}{" "}
                  Lead
                  {selectedLeads.length !== 1 ? "s" : ""}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          )}
          {!canGenerate && !settingsMode && (
            <p className="text-white/50 inter-regular text-xs mt-2">Complete profile to generate messages</p>
          )}
        </div>
      )}

      {/* Generation Preferences Modal */}
      <Dialog open={showGenerationModal} onOpenChange={setShowGenerationModal}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white inter-semibold text-lg flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-400" />
              Message Generation Preferences
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Networking Goal */}
            <div>
              <label className="text-white inter-semibold text-sm mb-2 block">What's your networking goal?</label>
              <Select value={networkingGoal} onValueChange={setNetworkingGoal}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Select your networking goal..." />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {networkingGoalOptions.map((goal) => (
                    <SelectItem key={goal} value={goal} className="text-white hover:bg-slate-700">
                      {goal}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Custom Goal Input */}
            {networkingGoal === "none of the above" && (
              <div>
                <label className="text-white inter-semibold text-sm mb-2 block">Specify your goal:</label>
                <Input
                  value={customGoal}
                  onChange={(e) => setCustomGoal(e.target.value)}
                  placeholder="Enter your custom networking goal..."
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40"
                />
              </div>
            )}

            {/* Target Company */}
            <div>
              <label className="text-white inter-semibold text-sm mb-2 block flex items-center gap-2">
                <Building2 className="h-4 w-4 text-green-400" />
                Target Company
              </label>
              <Input
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                placeholder="e.g., Google, Microsoft, Goldman Sachs..."
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40"
              />
              <p className="text-white/50 inter-regular text-xs mt-1">
                The company you're most interested in or targeting for opportunities
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4">
            <Button
              onClick={closeGenerationModal}
              variant="outline"
              className="text-white border-white/30 hover:bg-white/10 bg-transparent"
            >
              Cancel
            </Button>
            <Button
              onClick={generateMessages}
              disabled={
                !networkingGoal ||
                (networkingGoal === "none of the above" && !customGoal.trim()) ||
                !targetCompany.trim()
              }
              className="animated-bg text-white border-0"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Generate Messages
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Subject Examples Modal */}
      {showExamplesModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-slate-700">
              <div className="flex items-center justify-between">
                <h3 className="text-white inter-semibold text-lg">Subject Line Examples</h3>
                <Button
                  onClick={cancelExamplesEdit}
                  variant="ghost"
                  size="sm"
                  className="text-white/80 hover:text-white hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-white/60 inter-regular text-sm mt-1">
                Examples of effective subject lines for cold email outreach
              </p>
            </div>

            <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
              {/* Add New Example */}
              <div className="flex items-center gap-2">
                <Input
                  value={newExample}
                  onChange={(e) => setNewExample(e.target.value)}
                  placeholder="Add new subject line example..."
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40 flex-1"
                  onKeyPress={(e) => e.key === "Enter" && addExample()}
                />
                <Button
                  onClick={addExample}
                  disabled={!newExample.trim()}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>

              {/* Examples List */}
              <div className="space-y-2">
                {tempSubjectExamples.map((example, index) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-white/5 rounded-lg">
                    <Input
                      value={example}
                      onChange={(e) => editExample(index, e.target.value)}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40 flex-1 text-sm"
                    />
                    <Button
                      onClick={() => removeExample(index)}
                      size="sm"
                      variant="outline"
                      className="text-red-400 border-red-400/30 hover:bg-red-400/10 bg-transparent"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>

              {tempSubjectExamples.length === 0 && (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-white/40 mx-auto mb-4" />
                  <p className="text-white/60 inter-regular">No examples yet. Add some above!</p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-700 flex items-center justify-end gap-2">
              <Button
                onClick={cancelExamplesEdit}
                variant="outline"
                className="text-white border-white/30 hover:bg-white/10 bg-transparent"
              >
                Cancel
              </Button>
              <Button onClick={saveExamples} className="animated-bg text-white border-0">
                <Save className="h-4 w-4 mr-2" />
                Save Examples
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
